import { useRef } from "react";
import { GraduationCap, Plus, Trash2 } from "lucide-react";
import { createEducation } from "../../lib/resumeStore";
import type { Education, Resume } from "../../lib/resumeStore";
import DateField from "./DateField";

type EducationStepProps = {
  resume: Resume;
  onChange: (education: Education[]) => void;
  onSave: () => void;
  saving?: boolean;
};

const inputClass =
  "h-[34px] w-full rounded-[6px] border border-[#e4e4e7] bg-white px-2.5 text-[12.5px] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]";

export default function EducationStep({
  resume,
  onChange,
  onSave,
  saving = false,
}: EducationStepProps) {
  const education = resume.education;
  const educationRef = useRef(education);
  educationRef.current = education;

  const update = (id: string, patch: Partial<Education>) => {
    onChange(
      educationRef.current.map((entry) =>
        entry.id === id ? { ...entry, ...patch } : entry,
      ),
    );
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]">
            Education
          </h2>
          <p className="mt-[1px] text-[12.5px] leading-[18px] text-[#71717a]">
            Add your degrees, schools and certifications
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange([...educationRef.current, createEducation()])}
          className="inline-flex h-8 shrink-0 items-center gap-[6px] rounded-[6px] bg-[#ecdcff] px-[10px] text-[12px] font-medium text-[#5b0794] transition hover:bg-[#dcc5ff]"
        >
          <Plus className="h-[14px] w-[14px]" strokeWidth={2.1} />
          Add Education
        </button>
      </div>

      {education.length === 0 ? (
        <div className="mt-12 flex flex-col items-center text-center">
          <GraduationCap
            className="h-10 w-10 text-[#d4d4d8]"
            strokeWidth={1.35}
            aria-hidden="true"
          />
          <p className="mt-3 text-[12.5px] leading-[19px] text-[#71717a]">
            No education added yet.
            <br />
            Click &quot;Add Education&quot; to get started.
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-[14px]">
          {education.map((entry, index) => (
            <div
              key={entry.id}
              className="rounded-[8px] border border-[#e4e4e7] bg-white px-4 pb-3 pt-4 shadow-[0_1px_2px_rgba(16,24,40,0.03)]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-medium text-[#27272a]">
                  Education #{index + 1}
                </h3>
                <button
                  type="button"
                  aria-label={`Delete education ${index + 1}`}
                  onClick={() =>
                    onChange(
                      educationRef.current.filter((item) => item.id !== entry.id),
                    )
                  }
                  className="grid h-5 w-5 place-items-center rounded text-[#ef4444] transition hover:bg-[#fef2f2]"
                >
                  <Trash2 className="h-[15px] w-[15px]" strokeWidth={1.8} />
                </button>
              </div>

              <div className="mt-[11px] grid grid-cols-1 gap-[10px] min-[380px]:grid-cols-2">
                <input
                  value={entry.school}
                  onChange={(event) =>
                    update(entry.id, { school: event.target.value })
                  }
                  placeholder="School / University"
                  aria-label="School or university"
                  className={inputClass}
                />
                <input
                  value={entry.degree}
                  onChange={(event) =>
                    update(entry.id, { degree: event.target.value })
                  }
                  placeholder="Degree (e.g. B.Tech)"
                  aria-label="Degree"
                  className={inputClass}
                />
              </div>

              <div className="mt-[10px] grid grid-cols-1 gap-[10px] min-[380px]:grid-cols-2">
                <input
                  value={entry.field}
                  onChange={(event) =>
                    update(entry.id, { field: event.target.value })
                  }
                  placeholder="Field of study"
                  aria-label="Field of study"
                  className={inputClass}
                />
                <input
                  value={entry.grade}
                  onChange={(event) =>
                    update(entry.id, { grade: event.target.value })
                  }
                  placeholder="Grade / CGPA"
                  aria-label="Grade or CGPA"
                  className={inputClass}
                />
              </div>

              <div className="mt-[10px] grid grid-cols-1 gap-[10px] min-[380px]:grid-cols-2">
                <DateField
                  value={entry.startDate}
                  onChange={(startDate) => update(entry.id, { startDate })}
                  label="Start date"
                />
                <DateField
                  value={entry.endDate}
                  onChange={(endDate) => update(entry.id, { endDate })}
                  label="End date"
                  disabled={entry.current}
                />
              </div>

              <label className="mt-[10px] flex w-fit cursor-pointer items-center gap-[7px] text-[12px] text-[#3f3f46]">
                <input
                  type="checkbox"
                  checked={entry.current}
                  onChange={(event) =>
                    update(entry.id, {
                      current: event.target.checked,
                      endDate: event.target.checked ? "" : entry.endDate,
                    })
                  }
                  className="h-[13px] w-[13px] rounded-[3px] border-[#d4d4d8] accent-[#7209b7]"
                />
                Currently studying here
              </label>

              <textarea
                value={entry.description}
                onChange={(event) =>
                  update(entry.id, { description: event.target.value })
                }
                placeholder="Achievements, coursework, activities..."
                className="mt-[10px] block h-[72px] w-full resize-none rounded-[6px] border border-[#e4e4e7] bg-white p-2.5 text-[12.5px] leading-[1.6] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]"
              />
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className={`inline-flex h-9 w-fit items-center justify-center self-start rounded-[6px] bg-[#e9d5ff] px-5 text-[12.5px] font-medium text-[#3a0ca3] transition hover:bg-[#dcc5ff] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70 ${
          education.length > 0 ? "mt-4" : "mt-[78px]"
        }`}
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
