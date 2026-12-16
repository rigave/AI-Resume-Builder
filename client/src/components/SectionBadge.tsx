import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type SectionBadgeProps = {
  icon: LucideIcon;
  children: ReactNode;
};

export default function SectionBadge({ icon: Icon, children }: SectionBadgeProps) {
  return (
    <span className="inline-flex h-[31px] items-center gap-1.5 rounded-full border border-[#e9d5ff] bg-[#f5e8ff] px-[13px] text-[12.5px] font-medium text-[#5b0794]">
      <Icon aria-hidden="true" className="h-[13px] w-[13px]" strokeWidth={2.2} />
      {children}
    </span>
  );
}
