import { useState } from "react";
import { Plus, X } from "lucide-react";
import type { Resume } from "../../lib/resumeStore";

type SkillsStepProps = {
  resume: Resume;
  onSkillsChange: (skills: string[]) => void;
  onLanguagesChange: (languages: string[]) => void;
  onSave: () => void;
  saving?: boolean;
};

const inputClass =
  "h-[34px] w-full rounded-[6px] border border-[#e4e4e7] bg-white px-2.5 text-[12.5px] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]";

const SKILL_SUGGESTIONS = [
  "React",
  "TypeScript",
  "Node.js",
  "Python",
  "SQL",
  "Figma",
  "Project Management",
  "Data Analysis",
  "Communication",
  "Leadership",
];

const LANGUAGE_LEVELS = ["Native", "Fluent", "Professional", "Intermediate", "Basic"];

function dedupe(values: string[]) {
  const seen = new Set<string>();
  return values.filter((value) => {
    const key = value.trim().toLowerCase();
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default function SkillsStep({
  resume,
  onSkillsChange,
  onLanguagesChange,
  onSave,
  saving = false,
}: SkillsStepProps) {
  const [skillDraft, setSkillDraft] = useState("");
  const [languageDraft, setLanguageDraft] = useState("");
  const [languageLevel, setLanguageLevel] = useState("Fluent");

  const addSkills = (raw: string) => {
    const incoming = raw
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
    if (incoming.length === 0) return;
    onSkillsChange(dedupe([...resume.skills, ...incoming]).slice(0, 60));
    setSkillDraft("");
  };

  const addLanguage = () => {
    const name = languageDraft.trim();
    if (!name) return;
    const value = `${name} — ${languageLevel}`;
    onLanguagesChange(dedupe([...resume.languages, value]).slice(0, 30));
    setLanguageDraft("");
    setLanguageLevel("Fluent");
  };

  const unusedSuggestions = SKILL_SUGGESTIONS.filter(
    (suggestion) =>
      !resume.skills.some(
        (skill) => skill.toLowerCase() === suggestion.toLowerCase(),
      ),
  );

  return (
    <div className="flex flex-1 flex-col">
      <h2 className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]">
        Skills &amp; Languages
      </h2>
      <p className="mt-[1px] text-[12.5px] leading-[18px] text-[#71717a]">
        Show what you are great at and the languages you speak
      </p>

      <section className="mt-5">
        <span className="text-[12.5px] font-medium text-[#3f3f46]">Skills</span>
        <div className="mt-[5px] flex items-center gap-2">
          <input
            value={skillDraft}
            onChange={(event) => setSkillDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addSkills(skillDraft);
              }
            }}
            placeholder="e.g. React, Project Management"
            aria-label="Add a skill"
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => addSkills(skillDraft)}
            disabled={!skillDraft.trim()}
            className="inline-flex h-[34px] shrink-0 items-center gap-1 rounded-[6px] bg-[#ecdcff] px-3 text-[12px] font-medium text-[#5b0794] transition hover:bg-[#dcc5ff] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-[13px] w-[13px]" strokeWidth={2.2} />
            Add
          </button>
        </div>

        {unusedSuggestions.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] text-[#a1a1aa]">Suggestions:</span>
            {unusedSuggestions.slice(0, 6).map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => addSkills(suggestion)}
                className="rounded-full border border-[#e4e4e7] px-2 py-[2px] text-[10.5px] text-[#52525b] transition hover:border-[#7209b7] hover:text-[#5b0794]"
              >
                + {suggestion}
              </button>
            ))}
          </div>
        )}

        {resume.skills.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {resume.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1 rounded-full bg-[#f3e8ff] py-[3px] pl-2.5 pr-1.5 text-[11px] font-medium text-[#3a0ca3]"
              >
                {skill}
                <button
                  type="button"
                  aria-label={`Remove ${skill}`}
                  onClick={() =>
                    onSkillsChange(resume.skills.filter((item) => item !== skill))
                  }
                  className="grid h-4 w-4 place-items-center rounded-full text-[#7209b7] transition hover:bg-[#e9d5ff] hover:text-[#3a0ca3]"
                >
                  <X className="h-[10px] w-[10px]" strokeWidth={2.4} />
                </button>
              </span>
            ))}
          </div>
        )}
      </section>

      <section className="mt-5 border-t border-[#ececee] pt-4">
        <span className="text-[12.5px] font-medium text-[#3f3f46]">Languages</span>
        <div className="mt-[5px] flex flex-wrap items-center gap-2">
          <input
            value={languageDraft}
            onChange={(event) => setLanguageDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addLanguage();
              }
            }}
            placeholder="e.g. English, Hindi"
            aria-label="Add a language"
            className={`${inputClass} min-w-0 basis-full sm:flex-1 sm:basis-0`}
          />
          <select
            value={languageLevel}
            onChange={(event) => setLanguageLevel(event.target.value)}
            aria-label="Language proficiency"
            className="h-[34px] min-w-0 flex-1 rounded-[6px] border border-[#e4e4e7] bg-white px-2 text-[11.5px] text-[#27272a] outline-none transition focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff] sm:w-[122px] sm:flex-none"
          >
            {LANGUAGE_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addLanguage}
            disabled={!languageDraft.trim()}
            className="inline-flex h-[34px] shrink-0 items-center gap-1 rounded-[6px] bg-[#ecdcff] px-3 text-[12px] font-medium text-[#5b0794] transition hover:bg-[#dcc5ff] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-[13px] w-[13px]" strokeWidth={2.2} />
            Add
          </button>
        </div>

        {resume.languages.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {resume.languages.map((language) => (
              <span
                key={language}
                className="inline-flex items-center gap-1 rounded-full bg-[#ffe9f2] py-[3px] pl-2.5 pr-1.5 text-[11px] font-medium text-[#b5179e]"
              >
                {language}
                <button
                  type="button"
                  aria-label={`Remove ${language}`}
                  onClick={() =>
                    onLanguagesChange(
                      resume.languages.filter((item) => item !== language),
                    )
                  }
                  className="grid h-4 w-4 place-items-center rounded-full text-[#b5179e] transition hover:bg-[#ffe9f2] hover:text-[#8a0f73]"
                >
                  <X className="h-[10px] w-[10px]" strokeWidth={2.4} />
                </button>
              </span>
            ))}
          </div>
        )}

        <p className="mt-3 text-[11px] leading-[16px] text-[#a1a1aa]">
          Tip: add the languages you can work in. Recruiters often filter by
          language skills.
        </p>
      </section>

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="mt-5 inline-flex h-9 w-fit items-center justify-center self-start rounded-[6px] bg-[#e9d5ff] px-5 text-[12.5px] font-medium text-[#3a0ca3] transition hover:bg-[#dcc5ff] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
