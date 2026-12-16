import type { CSSProperties } from "react";
import type { PersonalInfo } from "../../lib/resumeStore";

/**
 * Resolves which image a template should draw. When the user removed the
 * background, the transparent cut-out is layered over a fill colour instead of
 * the original photo.
 */
function photoLayer(personal: PersonalInfo, accent: string) {
  const cutout = personal.photoBg !== "original" ? personal.photoCutout : "";

  if (cutout) {
    return {
      src: cutout,
      background: personal.photoBg === "white" ? "#ffffff" : accent,
    };
  }

  return { src: personal.photo, background: undefined as string | undefined };
}

type ResumePhotoProps = {
  personal: PersonalInfo;
  accent: string;
  /** Size, radius and ring utilities belong on the wrapper. */
  className?: string;
  style?: CSSProperties;
};

/** Photo with optional accent/white fill behind a background-removed cut-out. */
export default function ResumePhoto({
  personal,
  accent,
  className = "",
  style,
}: ResumePhotoProps) {
  const { src, background } = photoLayer(personal, accent);
  if (!src) return null;

  return (
    <span
      className={`resume-photo block ${className}`}
      style={{ backgroundColor: background, ...style }}
    >
      <img src={src} alt="" className="h-full w-full object-cover" />
    </span>
  );
}
