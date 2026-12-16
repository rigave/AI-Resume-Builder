import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  LayoutTemplate,
  Palette,
} from "lucide-react";
import AppHeader from "../components/AppHeader";
import PersonalInfoStep from "../components/editor/PersonalInfoStep";
import SummaryStep from "../components/editor/SummaryStep";
import ExperienceStep from "../components/editor/ExperienceStep";
import EducationStep from "../components/editor/EducationStep";
import SkillsStep from "../components/editor/SkillsStep";
import DesignPanel from "../components/editor/DesignPanel";
import ResumePreview from "../components/editor/ResumePreview";
import { ApiError, apiGetResume, apiUpdateResume } from "../lib/api";
import type {
  Education,
  Experience,
  PersonalInfo,
  Resume,
} from "../lib/resumeStore";

const steps = [
  "Personal Information",
  "Professional Summary",
  "Professional Experience",
  "Education",
  "Skills & Languages",
];

const emptyPersonal: PersonalInfo = {
  photo: "",
  photoCutout: "",
  photoBg: "original",
  fullName: "",
  email: "",
  phone: "",
  location: "",
  profession: "",
  linkedin: "",
  website: "",
  dob: "",
  gender: "",
  maritalStatus: "",
  nationality: "",
};

function normalizeResume(resume: Resume): Resume {
  return {
    ...resume,
    template: resume.template || "classic",
    accent: resume.accent || "#7209b7",
    skills: resume.skills ?? [],
    languages: resume.languages ?? [],
    education: resume.education ?? [],
    experiences: resume.experiences ?? [],
    personal: { ...emptyPersonal, ...resume.personal },
  };
}

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resume, setResume] = useState<Resume | null>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [designOpen, setDesignOpen] = useState(false);

  const resumeRef = useRef<Resume | null>(null);
  resumeRef.current = resume;
  const skipAutosave = useRef(true);

  useEffect(() => {
    if (!id) {
      navigate("/dashboard", { replace: true });
      return;
    }

    let active = true;
    skipAutosave.current = true;
    setLoading(true);
    setLoadError("");
    setSaveError("");
    setSavedAt(null);
    setStep(0);
    setResume(null);

    apiGetResume(id)
      .then((next) => {
        if (!active) return;
        setResume(normalizeResume(next));
        setSavedAt(new Date(next.updatedAt));
      })
      .catch((error) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 404) {
          navigate("/dashboard", { replace: true });
          return;
        }
        setLoadError(
          error instanceof Error
            ? error.message
            : "Could not load this resume.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, navigate]);

  const persist = useCallback(async () => {
    const current = resumeRef.current;
    if (!current) return;

    setSaving(true);
    setSaveError("");
    try {
      const updated = await apiUpdateResume(current.id, {
        title: current.title,
        isPublic: current.isPublic,
        template: current.template,
        accent: current.accent,
        personal: current.personal,
        summary: current.summary,
        skills: current.skills,
        languages: current.languages,
        experiences: current.experiences.map((experience) => ({
          company: experience.company,
          jobTitle: experience.jobTitle,
          startDate: experience.startDate,
          endDate: experience.endDate,
          current: experience.current,
          description: experience.description,
        })),
        education: current.education.map((entry) => ({
          school: entry.school,
          degree: entry.degree,
          field: entry.field,
          startDate: entry.startDate,
          endDate: entry.endDate,
          current: entry.current,
          grade: entry.grade,
          description: entry.description,
        })),
      });
      setSavedAt(new Date(updated.updatedAt));
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not save your changes.",
      );
    } finally {
      setSaving(false);
    }
  }, []);

  // Debounced autosave so edits are not lost between explicit saves.
  useEffect(() => {
    if (!resume) return;
    if (skipAutosave.current) {
      skipAutosave.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      void persist();
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [resume, persist]);

  const goBack = () => {
    void persist();
    navigate("/dashboard");
  };

  const next = () => {
    if (step < steps.length - 1) {
      void persist();
      setStep((current) => current + 1);
      window.scrollTo({ top: 0 });
    } else {
      void persist().then(() => navigate("/dashboard"));
    }
  };

  const previous = () => {
    if (step > 0) {
      void persist();
      setStep((current) => current - 1);
      window.scrollTo({ top: 0 });
    }
  };

  const download = () => {
    void persist();
    window.print();
  };

  const updatePersonal = (patch: Partial<PersonalInfo>) => {
    setResume((current) =>
      current
        ? { ...current, personal: { ...current.personal, ...patch } }
        : current,
    );
  };

  const updateExperiences = (experiences: Experience[]) => {
    setResume((current) => (current ? { ...current, experiences } : current));
  };

  const updateEducation = (education: Education[]) => {
    setResume((current) => (current ? { ...current, education } : current));
  };

  const updateSkills = (skills: string[]) => {
    setResume((current) => (current ? { ...current, skills } : current));
  };

  const updateLanguages = (languages: string[]) => {
    setResume((current) => (current ? { ...current, languages } : current));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fbfbfb]">
        <AppHeader />
        <main className="mx-auto flex w-full max-w-[1108px] flex-col items-center gap-3 px-4 py-24 text-center">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#d4d4d8] border-t-[#7209b7]" />
          <p className="text-[12.5px] text-[#71717a]">Loading your resume…</p>
        </main>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-[#fbfbfb]">
        <AppHeader />
        <main className="mx-auto w-full max-w-[560px] px-4 py-20 text-center">
          <h1 className="text-[18px] font-semibold text-[#18181b]">
            Resume unavailable
          </h1>
          <p className="mt-2 text-[12.5px] leading-[19px] text-[#71717a]">
            {loadError || "This resume could not be opened."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="mt-5 inline-flex h-9 items-center justify-center rounded-[6px] bg-[#7209b7] px-4 text-[12.5px] font-medium text-white transition hover:bg-[#5b0794]"
          >
            Back to Dashboard
          </button>
        </main>
      </div>
    );
  }

  const isPrivate = !resume.isPublic;

  return (
    <div className="min-h-screen bg-[#fbfbfb]">
      <AppHeader />

      <main className="mx-auto w-full max-w-[1108px] px-4 pb-16 pt-[22px] sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void goBack()}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[#27272a] transition hover:text-[#7209b7]"
            >
              <ArrowLeft className="h-[15px] w-[15px]" strokeWidth={2} />
              Back to Dashboard
            </button>
            <span
              className={`hidden text-[11px] sm:inline ${
                saveError ? "max-w-[220px] truncate text-[#b91c1c]" : "text-[#a1a1aa]"
              }`}
              title={saveError || undefined}
            >
              {saveError
                ? saveError
                : saving
                  ? "Saving..."
                  : savedAt
                    ? `Saved ${savedAt.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}`
                    : ""}
            </span>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                setResume((current) =>
                  current
                    ? { ...current, isPublic: !current.isPublic }
                    : current,
                )
              }
              className="inline-flex h-8 min-w-[88px] items-center justify-center gap-[6px] rounded-[8px] bg-[#f3e8ff] px-3 text-[12.5px] font-medium text-[#7209b7] transition hover:bg-[#e9d5ff]"
            >
              {isPrivate ? (
                <EyeOff className="h-[14px] w-[14px]" strokeWidth={1.8} />
              ) : (
                <Eye className="h-[14px] w-[14px]" strokeWidth={1.8} />
              )}
              {isPrivate ? "Private" : "Public"}
            </button>
            <button
              type="button"
              onClick={() => void download()}
              className="inline-flex h-8 min-w-[117px] items-center justify-center gap-[6px] rounded-[8px] bg-[#f3e8ff] px-3 text-[12.5px] font-medium text-[#7209b7] transition hover:bg-[#e9d5ff]"
            >
              <Download className="h-[14px] w-[14px]" strokeWidth={1.8} />
              Download
            </button>
          </div>
        </div>

        <div className="mt-[14px] grid grid-cols-1 items-start gap-5 lg:grid-cols-[444px_minmax(0,1fr)] lg:gap-[27px]">
          <section className="relative flex min-h-[467px] flex-col overflow-hidden rounded-[10px] border border-[#e4e4e7] bg-white px-[19px] pb-5 pt-[15px] shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            <div
              className="absolute left-0 top-0 h-[3px] bg-[#7209b7] transition-[width] duration-300"
              style={{ width: `${(step / (steps.length - 1)) * 100}%` }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-[7px]">
                <button
                  type="button"
                  onClick={() => setDesignOpen(true)}
                  className="inline-flex h-8 items-center gap-[6px] rounded-[6px] bg-[#f3e8ff] px-[9px] text-[12px] font-medium text-[#7209b7] transition hover:bg-[#e9d5ff]"
                >
                  <LayoutTemplate className="h-[14px] w-[14px]" strokeWidth={1.8} />
                  Template
                </button>
                <button
                  type="button"
                  onClick={() => setDesignOpen(true)}
                  className="inline-flex h-8 items-center gap-[6px] rounded-[6px] bg-[#ffe9f2] px-[9px] text-[12px] font-medium text-[#b5179e] transition hover:bg-[#ffd6e8]"
                >
                  <Palette className="h-[14px] w-[14px]" strokeWidth={1.8} />
                  Accent
                  <span
                    className="h-[9px] w-[9px] rounded-full ring-1 ring-black/10"
                    style={{ backgroundColor: resume.accent }}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <div className="flex w-full items-center justify-end gap-4 text-[12.5px] font-medium text-[#3f3f46] sm:w-auto sm:pr-[17px]">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={() => void previous()}
                    className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#e4e4e7] bg-white px-3 transition hover:border-[#e9d5ff] hover:text-[#7209b7] sm:h-auto sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0"
                  >
                    <ChevronLeft className="h-[14px] w-[14px]" strokeWidth={2} />
                    Previous
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void next()}
                  className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full border border-[#e9d5ff] bg-[#faf5ff] px-3 text-[#5b0794] transition hover:border-[#d8b4fe] hover:bg-[#f3e8ff] sm:h-auto sm:rounded-none sm:border-0 sm:bg-transparent sm:px-0 sm:text-[#3f3f46] sm:hover:bg-transparent sm:hover:text-[#7209b7]"
                >
                  Next
                  <ChevronRight className="h-[14px] w-[14px]" strokeWidth={2} />
                </button>
              </div>
            </div>

            <div className="mt-[10px] border-t border-[#ececee]" />

            <div className="flex flex-1 flex-col pt-[18px]">
              {step === 0 && (
                <PersonalInfoStep
                  resume={resume}
                  onChange={updatePersonal}
                  onSave={persist}
                  saving={saving}
                />
              )}
              {step === 1 && (
                <SummaryStep
                  resume={resume}
                  onChange={(summary) =>
                    setResume((current) =>
                      current ? { ...current, summary } : current,
                    )
                  }
                  onSave={persist}
                  saving={saving}
                />
              )}
              {step === 2 && (
                <ExperienceStep
                  resume={resume}
                  onChange={updateExperiences}
                  onSave={persist}
                  saving={saving}
                />
              )}
              {step === 3 && (
                <EducationStep
                  resume={resume}
                  onChange={updateEducation}
                  onSave={persist}
                  saving={saving}
                />
              )}
              {step === 4 && (
                <SkillsStep
                  resume={resume}
                  onSkillsChange={updateSkills}
                  onLanguagesChange={updateLanguages}
                  onSave={persist}
                  saving={saving}
                />
              )}
            </div>
          </section>

          <ResumePreview resume={resume} />
        </div>
      </main>

      <DesignPanel
        open={designOpen}
        onClose={() => setDesignOpen(false)}
        resume={resume}
        onTemplateChange={(template) =>
          setResume((current) => (current ? { ...current, template } : current))
        }
        onAccentChange={(accent) =>
          setResume((current) => (current ? { ...current, accent } : current))
        }
      />
    </div>
  );
}
