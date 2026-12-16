import { useRef, useState } from "react";
import {
  Briefcase,
  CalendarDays,
  Flag,
  Globe,
  Heart,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import type {
  PersonalInfo,
  PhotoBackground,
  Resume,
} from "../../lib/resumeStore";
import {
  photoStageLabel,
  processPhoto,
  removeBackground,
} from "../../lib/photo";
import ResumePhoto from "./ResumePhoto";

type PersonalInfoStepProps = {
  resume: Resume;
  onChange: (personal: Partial<PersonalInfo>) => void;
  onSave: () => void;
  saving?: boolean;
};

const inputClass =
  "mt-[5px] h-[36px] w-full rounded-[8px] border border-[#e4e4e7] bg-white px-3 text-[13px] text-[#18181b] shadow-[0_1px_2px_rgba(16,24,40,0.04)] outline-none transition placeholder:text-[#a1a1aa] focus:border-[#7209b7] focus:ring-2 focus:ring-[#f3e8ff]";

function FieldLabel({
  icon: Icon,
  children,
  required = false,
}: {
  icon: typeof User;
  children: string;
  required?: boolean;
}) {
  return (
    <span className="flex items-center gap-[7px] text-[12.5px] font-medium leading-[15px] text-[#3f3f46]">
      <Icon className="h-[14px] w-[14px] text-[#71717a]" strokeWidth={1.8} />
      {children}
      {required && (
        <span aria-hidden="true" className="-ml-[3px] text-[#ef4444]">
          *
        </span>
      )}
    </span>
  );
}

const fillOptions: { id: PhotoBackground; label: string }[] = [
  { id: "accent", label: "Accent" },
  { id: "white", label: "White" },
];

export default function PersonalInfoStep({
  resume,
  onChange,
  onSave,
  saving = false,
}: PersonalInfoStepProps) {
  const photoRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [stage, setStage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [notice, setNotice] = useState("");
  const personal = resume.personal;
  const cutoutOn = personal.photoBg !== "original";

  const handlePhoto = async (file: File | undefined) => {
    if (!file) return;
    setPhotoError("");
    setNotice("");
    // Re-apply background removal automatically when it was already on.
    const wantsCutout = cutoutOn;
    setBusy("upload");
    setStage(photoStageLabel("preparing"));

    try {
      const result = await processPhoto(file, {
        removeBackground: wantsCutout,
        onStage: (_next, label) => setStage(label),
      });

      onChange({
        photo: result.photo,
        photoCutout: result.cutout ?? "",
        photoBg: wantsCutout && result.cutout ? personal.photoBg : "original",
      });

      if (wantsCutout && result.cutout) {
        setNotice("Background removed. Pick a fill colour below.");
      } else if (wantsCutout) {
        setNotice("We could not remove this background, so the original is shown.");
      } else if (!result.faceFound) {
        setNotice("No face detected, so the photo was centred.");
      }
    } catch (error) {
      setPhotoError(
        error instanceof Error
          ? error.message
          : "We could not process this photo.",
      );
    } finally {
      setBusy(null);
      setStage("");
    }
  };

  const toggleBackground = async () => {
    if (!personal.photo || busy) return;
    setPhotoError("");
    setNotice("");

    if (cutoutOn) {
      onChange({ photoBg: "original" });
      return;
    }
    if (personal.photoCutout) {
      onChange({ photoBg: "accent" });
      return;
    }

    setBusy("remove");
    setStage(photoStageLabel("preparing"));
    try {
      const cutout = await removeBackground(personal.photo, (_next, label) =>
        setStage(label),
      );
      onChange({ photoCutout: cutout, photoBg: "accent" });
    } catch (error) {
      setPhotoError(
        error instanceof Error
          ? error.message
          : "Background removal is unavailable right now.",
      );
    } finally {
      setBusy(null);
      setStage("");
    }
  };

  return (
    <div>
      <h2 className="text-[16px] font-semibold leading-6 tracking-[-0.01em] text-[#18181b]">
        Personal Information
      </h2>
      <p className="mt-[1px] text-[12.5px] leading-[18px] text-[#71717a]">
        Get Started with the personal information
      </p>

      <div className="mt-[17px] flex items-start gap-[12px]">
        <button
          type="button"
          onClick={() => photoRef.current?.click()}
          disabled={Boolean(busy)}
          aria-label={personal.photo ? "Replace photo" : "Upload a photo"}
          className="relative grid h-[52px] w-[52px] shrink-0 place-items-center overflow-hidden rounded-full border border-[#d4d4d8] bg-white text-[#52525b] transition hover:border-[#a1a1aa] disabled:cursor-wait"
        >
          {personal.photo ? (
            <ResumePhoto
              personal={personal}
              accent={resume.accent}
              className="h-full w-full rounded-full"
            />
          ) : (
            <User className="h-[19px] w-[19px]" strokeWidth={1.7} />
          )}
          {busy === "upload" && (
            <span className="absolute inset-0 grid place-items-center bg-white/75">
              <Loader2 className="h-[15px] w-[15px] animate-spin text-[#7209b7]" />
            </span>
          )}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <button
              type="button"
              onClick={() => photoRef.current?.click()}
              disabled={Boolean(busy)}
              className="text-[12.5px] text-[#71717a] transition hover:text-[#3f3f46] disabled:cursor-wait disabled:opacity-60"
            >
              {personal.photo ? "Change photo" : "upload user image"}
            </button>

            {personal.photo && (
              <button
                type="button"
                role="switch"
                aria-checked={cutoutOn}
                onClick={() => void toggleBackground()}
                disabled={Boolean(busy)}
                className="inline-flex items-center gap-[7px] text-[12px] font-medium text-[#3f3f46] transition disabled:cursor-wait disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className={`relative h-[16px] w-[28px] rounded-full transition-colors ${
                    cutoutOn ? "bg-[#7209b7]" : "bg-[#d4d4d8]"
                  }`}
                >
                  <span
                    className={`absolute top-[2px] h-[12px] w-[12px] rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-all ${
                      cutoutOn ? "left-[14px]" : "left-[2px]"
                    }`}
                  />
                </span>
                Remove background
              </button>
            )}
          </div>

          {cutoutOn && (
            <div className="mt-[8px] flex flex-wrap items-center gap-[6px]">
              <span className="text-[11px] text-[#a1a1aa]">Fill</span>
              {fillOptions.map((option) => {
                const active = personal.photoBg === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => onChange({ photoBg: option.id })}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-[5px] rounded-full border px-[9px] py-[3px] text-[11px] font-medium transition ${
                      active
                        ? "border-[#7209b7] bg-[#faf5ff] text-[#7209b7]"
                        : "border-[#e4e4e7] bg-white text-[#52525b] hover:border-[#d4d4d8]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-[9px] w-[9px] rounded-full border border-black/10"
                      style={{
                        backgroundColor:
                          option.id === "accent" ? resume.accent : "#ffffff",
                      }}
                    />
                    {option.label}
                  </button>
                );
              })}
            </div>
          )}

          <div aria-live="polite">
            {busy && stage && (
              <p className="mt-[7px] text-[11.5px] text-[#7209b7]">{stage}</p>
            )}
            {!busy && notice && (
              <p className="mt-[7px] text-[11.5px] text-[#71717a]">{notice}</p>
            )}
            {photoError && (
              <p className="mt-[7px] text-[11.5px] text-[#dc2626]">
                {photoError}
              </p>
            )}
          </div>
        </div>
      </div>
      <input
        ref={photoRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          void handlePhoto(file);
        }}
      />

      <div className="mt-[22px] space-y-4">
        <label className="block">
          <FieldLabel icon={User} required>
            Full Name
          </FieldLabel>
          <input
            value={personal.fullName}
            onChange={(event) => onChange({ fullName: event.target.value })}
            placeholder="Enter your full name"
            autoComplete="name"
            className={inputClass}
          />
        </label>

        <label className="block">
          <FieldLabel icon={Mail} required>
            Email Address
          </FieldLabel>
          <input
            value={personal.email}
            onChange={(event) => onChange({ email: event.target.value })}
            placeholder="Enter your email address"
            type="email"
            autoComplete="email"
            className={inputClass}
          />
        </label>

        <label className="block">
          <FieldLabel icon={Phone}>Phone Number</FieldLabel>
          <input
            value={personal.phone}
            onChange={(event) => onChange({ phone: event.target.value })}
            placeholder="Enter your phone number"
            type="tel"
            autoComplete="tel"
            className={inputClass}
          />
        </label>

        <label className="block">
          <FieldLabel icon={MapPin}>Location</FieldLabel>
          <input
            value={personal.location}
            onChange={(event) => onChange({ location: event.target.value })}
            placeholder="Enter your location"
            autoComplete="address-level2"
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          <label className="block">
            <FieldLabel icon={CalendarDays}>Date of Birth</FieldLabel>
            <input
              value={personal.dob}
              onChange={(event) => onChange({ dob: event.target.value })}
              type="date"
              autoComplete="bday"
              className={`${inputClass} pr-2`}
            />
          </label>

          <label className="block">
            <FieldLabel icon={User}>Gender</FieldLabel>
            <select
              value={personal.gender}
              onChange={(event) => onChange({ gender: event.target.value })}
              className={inputClass}
            >
              <option value="">Select</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2">
          <label className="block">
            <FieldLabel icon={Heart}>Marital Status</FieldLabel>
            <select
              value={personal.maritalStatus}
              onChange={(event) =>
                onChange({ maritalStatus: event.target.value })
              }
              className={inputClass}
            >
              <option value="">Select</option>
              <option value="Single">Single</option>
              <option value="Married">Married</option>
              <option value="Divorced">Divorced</option>
              <option value="Widowed">Widowed</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>

          <label className="block">
            <FieldLabel icon={Flag}>Nationality</FieldLabel>
            <input
              value={personal.nationality}
              onChange={(event) =>
                onChange({ nationality: event.target.value })
              }
              placeholder="e.g. Indian"
              className={inputClass}
            />
          </label>
        </div>

        <label className="block">
          <FieldLabel icon={Briefcase}>Profession</FieldLabel>
          <input
            value={personal.profession}
            onChange={(event) => onChange({ profession: event.target.value })}
            placeholder="Enter your profession"
            className={inputClass}
          />
        </label>

        <label className="block">
          <FieldLabel icon={Linkedin}>LinkedIn</FieldLabel>
          <input
            value={personal.linkedin}
            onChange={(event) => onChange({ linkedin: event.target.value })}
            placeholder="Enter your LinkedIn profile"
            className={inputClass}
          />
        </label>

        <label className="block">
          <FieldLabel icon={Globe}>Website</FieldLabel>
          <input
            value={personal.website}
            onChange={(event) => onChange({ website: event.target.value })}
            placeholder="Enter your website"
            className={inputClass}
          />
        </label>
      </div>

      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="mt-5 inline-flex h-9 w-fit items-center justify-center rounded-[6px] bg-[#e9d5ff] px-5 text-[12.5px] font-medium text-[#3a0ca3] transition hover:bg-[#dcc5ff] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
      >
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </div>
  );
}
