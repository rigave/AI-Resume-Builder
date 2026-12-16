import type { Resume } from "../../lib/resumeStore";
import { isTemplateId } from "../../lib/templates";
import { TemplateCanvas } from "./ResumeTemplates";

type ResumePreviewProps = {
  resume: Resume;
};

export default function ResumePreview({ resume }: ResumePreviewProps) {
  const template = isTemplateId(resume.template) ? resume.template : "classic";

  return (
    <div
      id="resume-preview"
      className="min-h-[467px] overflow-hidden rounded-[10px] border border-[#e4e4e7] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      <TemplateCanvas
        template={template}
        resume={resume}
        accent={resume.accent || "#7209b7"}
      />
    </div>
  );
}
