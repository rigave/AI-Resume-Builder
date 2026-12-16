import { useEffect, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";

type DateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  disabled?: boolean;
};

function toDisplay(value: string) {
  if (!value) return "";
  const [year, month, day] = value.split("-");
  if (!year || !month || !day) return value;
  return `${month}/${day}/${year}`;
}

function toIso(value: string) {
  const match = value.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return "";
  const [, month, day, year] = match;
  const mm = month.padStart(2, "0");
  const dd = day.padStart(2, "0");
  const date = new Date(`${year}-${mm}-${dd}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "";
  return `${year}-${mm}-${dd}`;
}

export default function DateField({
  value,
  onChange,
  label,
  disabled = false,
}: DateFieldProps) {
  const [text, setText] = useState(() => toDisplay(value));
  const pickerRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setText(toDisplay(value));
  }, [value]);

  return (
    <div className="relative">
      <input
        type="text"
        inputMode="numeric"
        value={text}
        disabled={disabled}
        aria-label={label}
        placeholder="mm/dd/yyyy"
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          const iso = toIso(next);
          if (iso) onChange(iso);
          else if (!next.trim()) onChange("");
        }}
        onBlur={() => {
          if (!toIso(text) && text.trim()) setText(toDisplay(value));
        }}
        className="h-[34px] w-full rounded-[6px] border border-[#e4e4e7] bg-white pl-2.5 pr-9 text-[12.5px] text-[#27272a] shadow-[0_1px_2px_rgba(16,24,40,0.03)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff] disabled:cursor-not-allowed disabled:bg-[#fafafa] disabled:text-[#a1a1aa]"
      />
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled}
        aria-label={`Open ${label.toLowerCase()} picker`}
        onClick={() => {
          const picker = pickerRef.current;
          if (!picker) return;
          const withPicker = picker as HTMLInputElement & {
            showPicker?: () => void;
          };
          if (typeof withPicker.showPicker === "function") {
            withPicker.showPicker();
          } else {
            picker.click();
          }
        }}
        className="absolute right-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center rounded text-[#71717a] transition hover:text-[#27272a] disabled:cursor-not-allowed disabled:text-[#c4c4c8]"
      >
        <CalendarDays className="h-[14px] w-[14px]" strokeWidth={1.7} />
      </button>
      <input
        ref={pickerRef}
        type="date"
        value={value}
        disabled={disabled}
        aria-hidden="true"
        tabIndex={-1}
        onChange={(event) => {
          onChange(event.target.value);
          setText(toDisplay(event.target.value));
        }}
        className="pointer-events-none absolute bottom-0 right-0 h-0 w-0 opacity-0"
      />
    </div>
  );
}
