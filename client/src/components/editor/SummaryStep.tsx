import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { apiGenerateSummary } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import type { Resume } from "../../lib/resumeStore";

type SummaryStepProps = {
  resume: Resume;
  onChange: (summary: string) => void;
  onSave: () => void;
  saving?: boolean;
};

export default function SummaryStep({
  resume,
  onChange,
  onSave,
  saving = false,
}: SummaryStepProps) {
  const { refreshUser } = useAuth();
  const [enhancing, setEnhancing] = useState(false);
  const [aiError, setAiError] = useState("");

  const enhance = async () => {
    setAiError("");

    if (!resume.personal.profession.trim()) {
      setAiError(
        "Add your profession in the Personal Information step before using AI.",
      );
      return;
    }

    const experience = resume.experiences
      .map((item) =>
        [item.jobTitle, item.company].filter(Boolean).join(" at "),
      )
      .filter(Boolean)
      .join("; ");

    setEnhancing(true);
    try {
      const result = await apiGenerateSummary({
        profession: resume.personal.profession,
        experience: experience || undefined,
        draft: resume.summary.trim() || undefined,
      });
      onChange(result.text);
      await refreshUser();
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Could not generate a summary. Please try again.",
      );
    } finally {
      setEnhancing(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]">
            Professional Summary
          </h2>
          <p className="mt-[1px] text-[12.5px] leading-[18px] text-[#71717a]">
            Add summary for your resume here
          </p>
        </div>
        <button
          type="button"
          onClick={() => void enhance()}
          disabled={enhancing}
          className="inline-flex h-8 shrink-0 items-center gap-[6px] rounded-[6px] bg-[#ffe9f2] px-[10px] text-[12px] font-medium text-[#b5179e] transition hover:bg-[#ffd6e8] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {enhancing ? (
            <Loader2 className="h-[14px] w-[14px] animate-spin" />
          ) : (
            <Sparkles className="h-[14px] w-[14px]" strokeWidth={1.9} />
          )}
          {enhancing ? "Enhancing..." : "AI Enhance"}
        </button>
      </div>

      <textarea
        value={resume.summary}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Write a compelling professional summary that highlights your key strengths and career objectives..."
        className="mt-[18px] h-[147px] w-full resize-none rounded-[8px] border border-[#e4e4e7] bg-white p-3 text-[12.5px] leading-[1.65] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]"
      />

      {aiError && (
        <p
          role="alert"
          className="mt-2 rounded-[6px] bg-[#fef2f2] px-2.5 py-1.5 text-[11.5px] leading-[16px] text-[#b91c1c]"
        >
          {aiError}
        </p>
      )}

      <p className="mt-[10px] px-4 text-center text-[11px] leading-[16px] text-[#71717a]">
        Tip: Keep it concise (3-4 sentences) and focus on your most relevant
        achievements and skills.
      </p>

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="mt-3 inline-flex h-9 w-fit items-center justify-center self-start rounded-[6px] bg-[#e9d5ff] px-5 text-[12.5px] font-medium text-[#3a0ca3] transition hover:bg-[#dcc5ff] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
