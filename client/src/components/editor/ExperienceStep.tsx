import { useRef, useState } from "react";
import { Briefcase, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { apiGenerateJobDescription } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { createExperience } from "../../lib/resumeStore";
import type { Experience, Resume } from "../../lib/resumeStore";
import DateField from "./DateField";

type ExperienceStepProps = {
  resume: Resume;
  onChange: (experiences: Experience[]) => void;
  onSave: () => void;
  saving?: boolean;
};

const inputClass =
  "h-[34px] w-full rounded-[6px] border border-[#e4e4e7] bg-white px-2.5 text-[12.5px] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]";

export default function ExperienceStep({
  resume,
  onChange,
  onSave,
  saving = false,
}: ExperienceStepProps) {
  const { refreshUser } = useAuth();
  const experiences = resume.experiences;
  const experiencesRef = useRef(experiences);
  experiencesRef.current = experiences;

  const [enhancingId, setEnhancingId] = useState<string | null>(null);
  const [aiError, setAiError] = useState("");

  const update = (id: string, patch: Partial<Experience>) => {
    onChange(
      experiencesRef.current.map((experience) =>
        experience.id === id ? { ...experience, ...patch } : experience,
      ),
    );
  };

  const addExperience = () => {
    onChange([...experiencesRef.current, createExperience()]);
  };

  const enhance = async (experience: Experience) => {
    setAiError("");

    if (!experience.jobTitle.trim()) {
      setAiError("Add a job title before using AI.");
      return;
    }

    setEnhancingId(experience.id);
    try {
      const result = await apiGenerateJobDescription({
        jobTitle: experience.jobTitle,
        company: experience.company.trim() || undefined,
        draft: experience.description.trim() || undefined,
      });
      update(experience.id, { description: result.text });
      await refreshUser();
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Could not generate a job description. Please try again.",
      );
    } finally {
      setEnhancingId(null);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]">
            Professional Experience
          </h2>
          <p className="mt-[1px] text-[12.5px] leading-[18px] text-[#71717a]">
            Add your job experience
          </p>
        </div>
        <button
          type="button"
          onClick={addExperience}
          className="inline-flex h-8 shrink-0 items-center gap-[6px] rounded-[6px] bg-[#ecdcff] px-[10px] text-[12px] font-medium text-[#5b0794] transition hover:bg-[#dcc5ff]"
        >
          <Plus className="h-[14px] w-[14px]" strokeWidth={2.1} />
          Add Experience
        </button>
      </div>

      {aiError && (
        <p
          role="alert"
          className="mt-2 rounded-[6px] bg-[#fef2f2] px-2.5 py-1.5 text-[11.5px] leading-[16px] text-[#b91c1c]"
        >
          {aiError}
        </p>
      )}

      {experiences.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <Briefcase
            className="h-10 w-10 text-[#d4d4d8]"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <p className="mt-3 text-[12.5px] leading-[19px] text-[#71717a]">
            No work experience added yet.
            <br />
            Click &quot;Add Experience&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-[14px]">
          {experiences.map((experience, index) => {
            const isEnhancing = enhancingId === experience.id;

            return (
              <div
                key={experience.id}
                className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 pb-2.5 pt-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium text-[#27272a]">
                    Experience #{index + 1}
                  </h3>
                  <button
                    type="button"
                    aria-label={`Delete experience ${index + 1}`}
                    onClick={() =>
                      onChange(
                        experiencesRef.current.filter(
                          (item) => item.id !== experience.id,
                        ),
                      )
                    }
                    className="grid h-5 w-5 place-items-center rounded text-[#ef4444] transition hover:bg-[#fef2f2]"
                  >
                    <Trash2 className="h-[15px] w-[15px]" strokeWidth={1.8} />
                  </button>
                </div>

                <div className="mt-[11px] grid grid-cols-1 gap-[10px] min-[380px]:grid-cols-2">
                  <input
                    value={experience.company}
                    onChange={(event) =>
                      update(experience.id, { company: event.target.value })
                    }
                    placeholder="Company Name"
                    aria-label="Company Name"
                    className={inputClass}
                  />
                  <input
                    value={experience.jobTitle}
                    onChange={(event) =>
                      update(experience.id, { jobTitle: event.target.value })
                    }
                    placeholder="Job Title"
                    aria-label="Job Title"
                    className={inputClass}
                  />
                </div>

                <div className="mt-[10px] grid grid-cols-1 gap-[10px] min-[380px]:grid-cols-2">
                  <DateField
                    value={experience.startDate}
                    onChange={(startDate) =>
                      update(experience.id, { startDate })
                    }
                    label="Start date"
                  />
                  <DateField
                    value={experience.endDate}
                    onChange={(endDate) => update(experience.id, { endDate })}
                    label="End date"
                    disabled={experience.current}
                  />
                </div>

                <label className="mt-[10px] flex w-fit cursor-pointer items-center gap-[7px] text-[12px] text-[#3f3f46]">
                  <input
                    type="checkbox"
                    checked={experience.current}
                    onChange={(event) =>
                      update(experience.id, {
                        current: event.target.checked,
                        endDate: event.target.checked
                          ? ""
                          : experience.endDate,
                      })
                    }
                    className="h-[13px] w-[13px] rounded-[3px] border-[#d4d4d8] accent-[#7209b7]"
                  />
                  Currently working here
                </label>

                <div className="mt-[10px] flex items-center justify-between gap-3">
                  <span className="text-[12.5px] font-medium text-[#3f3f46]">
                    Job Description
                  </span>
                  <button
                    type="button"
                    onClick={() => void enhance(experience)}
                    disabled={enhancingId !== null}
                    className="inline-flex items-center gap-[4px] text-[11px] font-medium text-[#b5179e] transition hover:text-[#8a0f73] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isEnhancing ? (
                      <Loader2 className="h-[12px] w-[12px] animate-spin" />
                    ) : (
                      <Sparkles className="h-[12px] w-[12px]" strokeWidth={1.9} />
                    )}
                    {isEnhancing ? "Enhancing..." : "Enhance with AI"}
                  </button>
                </div>
                <textarea
                  value={experience.description}
                  onChange={(event) =>
                    update(experience.id, {
                      description: event.target.value,
                    })
                  }
                  placeholder="Describe your key responsibilities and achievements..."
                  className="mt-[6px] block h-[105px] w-full resize-none rounded-[6px] border border-[#e4e4e7] bg-white p-2.5 text-[12.5px] leading-[1.6] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]"
                />
              </div>
            );
          })}
        </div>
      )}

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className={`inline-flex h-9 w-fit items-center justify-center self-start rounded-[6px] bg-[#e9d5ff] px-5 text-[12.5px] font-medium text-[#3a0ca3] transition hover:bg-[#dcc5ff] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70 ${
          experiences.length > 0 ? "mt-4" : "mt-[78px]"
        }`}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
