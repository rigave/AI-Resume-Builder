import { useEffect, useRef, useState, type FormEvent } from "react";
import { Loader2, X } from "lucide-react";

type CreateResumeModalProps = {
  open: boolean;
  onClose: () => void;
  onCreate: (title: string) => Promise<void>;
};

export default function CreateResumeModal({
  open,
  onClose,
  onCreate,
}: CreateResumeModalProps) {
  const [title, setTitle] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setError("");
    setPending(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Give your resume a name first.");
      return;
    }

    setError("");
    setPending(true);
    try {
      await onCreate(trimmed);
    } catch (createError) {
      setError(
        createError instanceof Error
          ? createError.message
          : "Could not create the resume. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 pt-12 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-resume-title"
        className="relative min-h-[181px] w-full max-w-[336px] rounded-[10px] bg-white p-5 shadow-[0_20px_60px_rgba(0,0,0,0.24)]"
      >
        <div className="flex items-start justify-between gap-3">
          <h2
            id="create-resume-title"
            className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]"
          >
            Create a Resume
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            aria-label="Close dialog"
            className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-md text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#3f3f46] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="resume-title" className="sr-only">
            Resume title
          </label>
          <input
            ref={inputRef}
            id="resume-title"
            name="title"
            value={title}
            disabled={pending}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter resume title"
            className="mt-0 h-9 w-full rounded-[6px] border border-[#d4d4d8] bg-white px-3 text-[13px] text-[#18181b] outline-none transition placeholder:text-[#9ca3af] focus:border-[#7209b7] disabled:bg-[#fafafa]"
          />

          {error && (
            <p
              role="alert"
              className="mt-2 rounded-[6px] bg-[#fef2f2] px-2.5 py-1.5 text-[11.5px] leading-[16px] text-[#b91c1c]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[6px] bg-[#7209b7] text-[13.5px] font-medium text-white transition hover:bg-[#5b0794] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
          >
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}
            {pending ? "Creating..." : "Create Resume"}
          </button>
        </form>
      </div>
    </div>
  );
}
