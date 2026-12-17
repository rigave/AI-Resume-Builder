import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

type AuthInputProps = {
  icon: LucideIcon;
  name: string;
  type?: string;
  placeholder: string;
  autoComplete?: string;
  defaultValue?: string;
  inputMode?: "text" | "email" | "numeric";
  pattern?: string;
  maxLength?: number;
  autoFocus?: boolean;
};

export function AuthInput({
  icon: Icon,
  name,
  type = "text",
  placeholder,
  autoComplete,
  defaultValue,
  inputMode,
  pattern,
  maxLength,
  autoFocus,
}: AuthInputProps) {
  return (
    <div className="relative">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute left-[20px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#66606d]"
        strokeWidth={1.8}
      />
      <input
        aria-label={placeholder}
        className="auth-input"
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        defaultValue={defaultValue}
        inputMode={inputMode}
        pattern={pattern}
        maxLength={maxLength}
        autoFocus={autoFocus}
        required
      />
    </div>
  );
}

export default function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f5fa] px-5 py-12">
      <div className="w-full max-w-[308px] rounded-[24px] border border-[#e9ebe8] bg-white px-[27px] pb-[22px] pt-[44px] shadow-[0_2px_8px_rgba(24,31,26,0.025),0_12px_40px_rgba(24,31,26,0.025)]">
        <h1 className="text-center text-[30px] font-semibold leading-[1.15] tracking-[-0.045em] text-[#111412]">
          {title}
        </h1>
        <p className="mt-[4px] text-center text-[12.5px] leading-[1.45] text-[#636965]">
          {subtitle}
        </p>
        {children}
      </div>
    </main>
  );
}
