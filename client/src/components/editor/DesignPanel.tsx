import { useEffect } from "react";
import { Check, Palette, X } from "lucide-react";
import type { Resume } from "../../lib/resumeStore";
import {
  ACCENT_COLORS,
  RESUME_TEMPLATES,
  isTemplateId,
  type TemplateId,
} from "../../lib/templates";
import { TemplateCanvas } from "./ResumeTemplates";

type DesignPanelProps = {
  open: boolean;
  onClose: () => void;
  resume: Resume;
  onTemplateChange: (template: TemplateId) => void;
  onAccentChange: (accent: string) => void;
};

export default function DesignPanel({
  open,
  onClose,
  resume,
  onTemplateChange,
  onAccentChange,
}: DesignPanelProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeTemplate = isTemplateId(resume.template)
    ? resume.template
    : "classic";

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 py-8 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="design-panel-title"
        className="w-full max-w-[780px] rounded-[12px] bg-white p-5 shadow-[0_24px_70px_rgba(0,0,0,0.28)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2
              id="design-panel-title"
              className="text-[17px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]"
            >
              Design your resume
            </h2>
            <p className="mt-[2px] text-[12px] leading-[18px] text-[#71717a]">
              Pick a template and an accent colour. Changes save automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close design panel"
            className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-md text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#3f3f46]"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>

        <section className="mt-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#71717a]">
            Template
          </h3>
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3">
            {RESUME_TEMPLATES.map((template) => {
              const active = template.id === activeTemplate;
              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => onTemplateChange(template.id)}
                  aria-pressed={active}
                  aria-label={`Use ${template.name} template`}
                  className={`group relative overflow-hidden rounded-[9px] border bg-white text-left transition ${
                    active
                      ? "border-[#7209b7] shadow-[0_0_0_1px_#7209b7]"
                      : "border-[#e4e4e7] hover:border-[#a1a1aa]"
                  }`}
                >
                  <div className="relative h-[142px] overflow-hidden border-b border-[#f1f1f3] bg-[#fafafa]">
                    <div className="mx-auto w-[115px] sm:w-[210px]">
                      <div
                        className="pointer-events-none origin-top-left scale-[0.23] sm:scale-[0.42]"
                        style={{ width: 500 }}
                      >
                        <TemplateCanvas
                          template={template.id}
                          resume={resume}
                          accent={resume.accent || "#7209b7"}
                        />
                      </div>
                    </div>
                    {active && (
                      <span className="absolute right-2 top-2 grid h-5 w-5 place-items-center rounded-full bg-[#7209b7] text-white shadow">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-[12.5px] font-semibold text-[#18181b]">
                        {template.name}
                      </p>
                      <p className="truncate text-[10.5px] text-[#a1a1aa]">
                        {template.tag}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] leading-[16px] text-[#71717a]">
            {RESUME_TEMPLATES.find((item) => item.id === activeTemplate)?.description}
          </p>
        </section>

        <section className="mt-5 border-t border-[#ececee] pt-4">
          <h3 className="flex items-center gap-[6px] text-[11px] font-semibold uppercase tracking-[0.14em] text-[#71717a]">
            <Palette className="h-3.5 w-3.5" strokeWidth={1.9} />
            Accent colour
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-2.5">
            {ACCENT_COLORS.map((color) => {
              const active =
                color.value.toLowerCase() === resume.accent.toLowerCase();
              return (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => onAccentChange(color.value)}
                  aria-label={color.name}
                  aria-pressed={active}
                  title={color.name}
                  className={`grid h-8 w-8 place-items-center rounded-full transition ${
                    active
                      ? "ring-2 ring-[#18181b] ring-offset-2"
                      : "ring-1 ring-black/10 hover:scale-105"
                  }`}
                  style={{ backgroundColor: color.value }}
                >
                  {active && (
                    <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} />
                  )}
                </button>
              );
            })}
            <span className="ml-1 text-[11.5px] text-[#71717a]">
              {ACCENT_COLORS.find(
                (color) =>
                  color.value.toLowerCase() === resume.accent.toLowerCase(),
              )?.name ?? "Custom"}
            </span>
          </div>
        </section>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 items-center justify-center rounded-[6px] bg-[#7209b7] px-5 text-[12.5px] font-medium text-white transition hover:bg-[#5b0794] active:translate-y-px"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
