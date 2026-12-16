import {
  Cake,
  Flag,
  Globe,
  Heart,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  type LucideIcon,
} from "lucide-react";
import type { Resume } from "../../lib/resumeStore";
import { accentTint, type TemplateId } from "../../lib/templates";
import ResumePhoto from "./ResumePhoto";

type TemplateProps = {
  resume: Resume;
  accent: string;
};

type Contact = { icon: LucideIcon; value: string };

function cleanLink(value: string) {
  return value.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

function monthYear(value: string) {
  if (!value) return "";
  const normalized = value.length === 7 ? `${value}-01` : value;
  const date = new Date(`${normalized}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function dateRange(start: string, end: string, current: boolean) {
  const from = monthYear(start);
  const to = current ? "Present" : monthYear(end);
  if (!from && !to) return "";
  return [from, to].filter(Boolean).join(" – ");
}

function longDate(value: string) {
  if (!value) return "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function contactItems(resume: Resume): Contact[] {
  const { personal } = resume;
  return [
    personal.email ? { icon: Mail, value: personal.email } : null,
    personal.phone ? { icon: Phone, value: personal.phone } : null,
    personal.location ? { icon: MapPin, value: personal.location } : null,
    personal.linkedin
      ? { icon: Linkedin, value: cleanLink(personal.linkedin) }
      : null,
    personal.website ? { icon: Globe, value: cleanLink(personal.website) } : null,
  ].filter(Boolean) as Contact[];
}

function personalDetails(resume: Resume) {
  const { personal } = resume;
  return [
    personal.dob ? { icon: Cake, label: "Date of Birth", value: longDate(personal.dob) } : null,
    personal.gender ? { icon: Heart, label: "Gender", value: personal.gender } : null,
    personal.maritalStatus
      ? { icon: Heart, label: "Marital Status", value: personal.maritalStatus }
      : null,
    personal.nationality
      ? { icon: Flag, label: "Nationality", value: personal.nationality }
      : null,
  ].filter(Boolean) as { icon: LucideIcon; label: string; value: string }[];
}

function hasContent(values: string[]) {
  return values.some((value) => value.trim().length > 0);
}

function visibleExperiences(resume: Resume) {
  return resume.experiences.filter((experience) =>
    hasContent([
      experience.jobTitle,
      experience.company,
      experience.description,
      experience.startDate,
      experience.endDate,
    ]),
  );
}

function visibleEducation(resume: Resume) {
  return resume.education.filter((entry) =>
    hasContent([
      entry.school,
      entry.degree,
      entry.field,
      entry.grade,
      entry.description,
      entry.startDate,
      entry.endDate,
    ]),
  );
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Y";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function skillList(skills: string[]) {
  return skills.map((skill) => skill.trim()).filter(Boolean);
}

function languageList(languages: string[]) {
  return languages.map((language) => language.trim()).filter(Boolean);
}

function SectionTitle({
  children,
  accent,
}: {
  children: string;
  accent: string;
}) {
  return (
    <h2
      className="text-[14.5px] font-bold uppercase leading-[22px] tracking-[0.01em]"
      style={{ color: accent }}
    >
      {children}
    </h2>
  );
}

function ExperienceBlock({
  resume,
  accent,
  muted = "#71717a",
}: TemplateProps & { muted?: string }) {
  const experiences = visibleExperiences(resume);
  if (experiences.length === 0) return null;

  return (
    <section className="mt-[18px]">
      <SectionTitle accent={accent}>Professional Experience</SectionTitle>
      <div className="mt-[10px] space-y-[14px]">
        {experiences.map((experience) => (
          <div key={experience.id}>
            {(experience.jobTitle || experience.company) && (
              <p className="text-[13px] font-semibold leading-[20px] text-[#18181b]">
                {[experience.jobTitle, experience.company]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {dateRange(
              experience.startDate,
              experience.endDate,
              experience.current,
            ) && (
              <p className="mt-[1px] text-[11.5px]" style={{ color: muted }}>
                {dateRange(
                  experience.startDate,
                  experience.endDate,
                  experience.current,
                )}
              </p>
            )}
            {experience.description && (
              <p className="mt-[5px] whitespace-pre-line text-[12.5px] leading-[1.65] text-[#27272a]">
                {experience.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function EducationBlock({
  resume,
  accent,
  muted = "#71717a",
}: TemplateProps & { muted?: string }) {
  const entries = visibleEducation(resume);
  if (entries.length === 0) return null;

  return (
    <section className="mt-[18px]">
      <SectionTitle accent={accent}>Education</SectionTitle>
      <div className="mt-[10px] space-y-[12px]">
        {entries.map((entry) => (
          <div key={entry.id}>
            <p className="text-[13px] font-semibold leading-[20px] text-[#18181b]">
              {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                entry.school}
            </p>
            {(entry.school || entry.grade) && (
              <p className="mt-[1px] text-[11.5px]" style={{ color: muted }}>
                {[entry.school, entry.grade && `Grade: ${entry.grade}`]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
            {dateRange(entry.startDate, entry.endDate, entry.current) && (
              <p className="mt-[1px] text-[11.5px]" style={{ color: muted }}>
                {dateRange(entry.startDate, entry.endDate, entry.current)}
              </p>
            )}
            {entry.description && (
              <p className="mt-[4px] whitespace-pre-line text-[12.5px] leading-[1.6] text-[#3f3f46]">
                {entry.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

function DetailGrid({ resume }: { resume: Resume }) {
  const details = personalDetails(resume);
  if (details.length === 0) return null;

  return (
    <section className="mt-[18px]">
      <h2 className="text-[14.5px] font-bold uppercase leading-[22px] tracking-[0.01em] text-[#52525b]">
        Personal Details
      </h2>
      <dl className="mt-[9px] grid grid-cols-2 gap-x-6 gap-y-[5px]">
        {details.map(({ label, value }) => (
          <div key={label} className="flex gap-1.5 text-[12px] leading-[18px]">
            <dt className="font-medium text-[#52525b]">{label}:</dt>
            <dd className="text-[#27272a]">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Classic
// ---------------------------------------------------------------------------

function ClassicTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);

  return (
    <div className="px-[26px] pb-9 pt-9 text-[#18181b]">
      <div className="flex flex-col items-center">
        {personal.photo && (
          <ResumePhoto
            personal={personal}
            accent={accent}
            className="mb-3 h-16 w-16 rounded-full"
          />
        )}
        <h1
          className="text-center text-[28px] font-bold leading-[34px] tracking-[-0.02em]"
          style={{ color: accent }}
        >
          {personal.fullName.trim() || "Your Name"}
        </h1>
        {personal.profession.trim() && (
          <p className="mt-[2px] text-[13px] font-medium text-[#52525b]">
            {personal.profession}
          </p>
        )}

        {contacts.length > 0 && (
          <div className="mt-[10px] flex flex-wrap items-center justify-center gap-x-[18px] gap-y-[5px]">
            {contacts.map(({ icon: Icon, value }) => (
              <span
                key={value}
                className="inline-flex items-center gap-[5px] text-[12px] leading-[18px] text-[#3f3f46]"
              >
                <Icon
                  className="h-[12px] w-[12px] shrink-0 text-[#52525b]"
                  strokeWidth={1.8}
                />
                {value}
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={`${contacts.length > 0 ? "mt-[30px]" : "mt-[20px]"} border-t-[1.5px]`}
        style={{ borderColor: accent }}
      />

      {summary.trim() && (
        <section className="mt-[18px]">
          <SectionTitle accent={accent}>Professional Summary</SectionTitle>
          <p className="mt-[9px] whitespace-pre-line text-[12.5px] leading-[1.65] text-[#27272a]">
            {summary}
          </p>
        </section>
      )}

      <ExperienceBlock resume={resume} accent={accent} />
      <EducationBlock resume={resume} accent={accent} />

      {skills.length > 0 && (
        <section className="mt-[18px]">
          <SectionTitle accent={accent}>Skills</SectionTitle>
          <div className="mt-[9px] flex flex-wrap gap-[6px]">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-full px-2.5 py-[3px] text-[11px] font-medium"
                style={{
                  backgroundColor: accentTint(accent, 0.1),
                  color: accent,
                }}
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {languages.length > 0 && (
        <section className="mt-[16px]">
          <SectionTitle accent={accent}>Languages</SectionTitle>
          <p className="mt-[7px] text-[12.5px] leading-[1.6] text-[#27272a]">
            {languages.join(" · ")}
          </p>
        </section>
      )}

      <div className="[&_h2]:text-[#52525b]">
        <DetailGrid resume={resume} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Modern
// ---------------------------------------------------------------------------

function ModernTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);
  const details = personalDetails(resume);
  const experiences = visibleExperiences(resume);
  const education = visibleEducation(resume);

  return (
    <div className="grid grid-cols-[35%_65%] text-[#18181b]">
      <aside
        className="px-[18px] py-7"
        style={{
          backgroundColor: accentTint(accent, 0.09),
          borderRight: `1px solid ${accentTint(accent, 0.18)}`,
        }}
      >
        <div className="flex flex-col items-center text-center">
          {personal.photo ? (
            <ResumePhoto
              personal={personal}
              accent={accent}
              className="h-[74px] w-[74px] rounded-2xl"
              style={{ border: `3px solid ${accentTint(accent, 0.35)}` }}
            />
          ) : (
            <span
              className="grid h-[74px] w-[74px] place-items-center rounded-2xl text-[24px] font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              {initials(personal.fullName)}
            </span>
          )}
          <h1 className="mt-3 text-[19px] font-bold leading-[24px] tracking-[-0.01em]">
            {personal.fullName.trim() || "Your Name"}
          </h1>
          {personal.profession.trim() && (
            <p
              className="mt-[3px] text-[11.5px] font-medium leading-[16px]"
              style={{ color: accent }}
            >
              {personal.profession}
            </p>
          )}
        </div>

        {contacts.length > 0 && (
          <div className="mt-5">
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              Contact
            </h2>
            <ul className="mt-2 space-y-[6px]">
              {contacts.map(({ icon: Icon, value }) => (
                <li
                  key={value}
                  className="flex items-start gap-[6px] text-[10.5px] leading-[15px] text-[#3f3f46]"
                >
                  <Icon
                    className="mt-[1px] h-[11px] w-[11px] shrink-0 text-[#52525b]"
                    strokeWidth={1.9}
                  />
                  <span className="break-all">{value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {skills.length > 0 && (
          <div className="mt-5">
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              Skills
            </h2>
            <div className="mt-2 flex flex-wrap gap-[5px]">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-[4px] bg-white/70 px-[7px] py-[2px] text-[10px] font-medium text-[#3f3f46]"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {languages.length > 0 && (
          <div className="mt-5">
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              Languages
            </h2>
            <ul className="mt-2 space-y-[3px] text-[10.5px] leading-[15px] text-[#3f3f46]">
              {languages.map((language) => (
                <li key={language}>{language}</li>
              ))}
            </ul>
          </div>
        )}

        {details.length > 0 && (
          <div className="mt-5">
            <h2
              className="text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: accent }}
            >
              Details
            </h2>
            <ul className="mt-2 space-y-[4px] text-[10.5px] leading-[15px] text-[#3f3f46]">
              {details.map(({ label, value }) => (
                <li key={label}>
                  <span className="text-[#71717a]">{label}: </span>
                  {value}
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      <div className="px-[20px] py-7">
        {summary.trim() && (
          <section>
            <h2
              className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em]"
              style={{ color: accent }}
            >
              <span
                className="h-[2px] w-4 rounded-full"
                style={{ backgroundColor: accent }}
              />
              Profile
            </h2>
            <p className="mt-[7px] whitespace-pre-line text-[12px] leading-[1.65] text-[#27272a]">
              {summary}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mt-[18px]">
            <h2
              className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em]"
              style={{ color: accent }}
            >
              <span
                className="h-[2px] w-4 rounded-full"
                style={{ backgroundColor: accent }}
              />
              Experience
            </h2>
            <div className="mt-[9px] space-y-[13px]">
              {experiences.map((experience) => (
                <div key={experience.id}>
                  {experience.jobTitle && (
                    <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                      {experience.jobTitle}
                    </p>
                  )}
                  <p className="text-[11px] leading-[16px] text-[#52525b]">
                    {[
                      experience.company,
                      dateRange(
                        experience.startDate,
                        experience.endDate,
                        experience.current,
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {experience.description && (
                    <p className="mt-[4px] whitespace-pre-line text-[11.5px] leading-[1.6] text-[#3f3f46]">
                      {experience.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mt-[18px]">
            <h2
              className="flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.12em]"
              style={{ color: accent }}
            >
              <span
                className="h-[2px] w-4 rounded-full"
                style={{ backgroundColor: accent }}
              />
              Education
            </h2>
            <div className="mt-[9px] space-y-[11px]">
              {education.map((entry) => (
                <div key={entry.id}>
                  <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                    {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                      entry.school}
                  </p>
                  <p className="text-[11px] leading-[16px] text-[#52525b]">
                    {[
                      entry.school,
                      entry.grade && `Grade: ${entry.grade}`,
                      dateRange(entry.startDate, entry.endDate, entry.current),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {entry.description && (
                    <p className="mt-[3px] whitespace-pre-line text-[11.5px] leading-[1.6] text-[#3f3f46]">
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Minimal
// ---------------------------------------------------------------------------

function MinimalTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);
  const details = personalDetails(resume);
  const experiences = visibleExperiences(resume);
  const education = visibleEducation(resume);

  return (
    <div className="px-[27px] pb-9 pt-9 text-[#18181b]">
      <header className="flex items-start justify-between gap-5 border-b border-[#e4e4e7] pb-5">
        <div className="min-w-0">
          <h1 className="text-[30px] font-semibold leading-[34px] tracking-[-0.025em] text-[#18181b]">
            {personal.fullName.trim() || "Your Name"}
          </h1>
          {personal.profession.trim() && (
            <p
              className="mt-[3px] text-[12.5px] font-medium uppercase tracking-[0.14em]"
              style={{ color: accent }}
            >
              {personal.profession}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-[#71717a]">
              {contacts.map(({ value }, index) => (
                <span key={value} className="flex items-center gap-2">
                  {index > 0 && <span className="text-[#d4d4d8]">/</span>}
                  {value}
                </span>
              ))}
            </div>
          )}
        </div>
        {personal.photo && (
          <ResumePhoto
            personal={personal}
            accent={accent}
            className="h-14 w-14 shrink-0 rounded-full grayscale"
          />
        )}
      </header>

      {summary.trim() && (
        <section className="mt-5">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Summary
          </h2>
          <p className="mt-2 whitespace-pre-line text-[12.5px] leading-[1.7] text-[#27272a]">
            {summary}
          </p>
        </section>
      )}

      {experiences.length > 0 && (
        <section className="mt-5 border-t border-[#efeff1] pt-4">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Experience
          </h2>
          <div className="mt-2.5 space-y-[13px]">
            {experiences.map((experience) => (
              <div key={experience.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                    {[experience.jobTitle, experience.company]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {dateRange(
                    experience.startDate,
                    experience.endDate,
                    experience.current,
                  ) && (
                    <p className="shrink-0 text-[10.5px] text-[#a1a1aa]">
                      {dateRange(
                        experience.startDate,
                        experience.endDate,
                        experience.current,
                      )}
                    </p>
                  )}
                </div>
                {experience.description && (
                  <p className="mt-[3px] whitespace-pre-line text-[11.5px] leading-[1.65] text-[#3f3f46]">
                    {experience.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-5 border-t border-[#efeff1] pt-4">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Education
          </h2>
          <div className="mt-2.5 space-y-[10px]">
            {education.map((entry) => (
              <div key={entry.id} className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                    {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                      entry.school}
                  </p>
                  <p className="text-[11px] text-[#71717a]">
                    {[entry.school, entry.grade && `Grade: ${entry.grade}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {dateRange(entry.startDate, entry.endDate, entry.current) && (
                  <p className="shrink-0 text-[10.5px] text-[#a1a1aa]">
                    {dateRange(entry.startDate, entry.endDate, entry.current)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {skills.length > 0 && (
        <section className="mt-5 border-t border-[#efeff1] pt-4">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Skills
          </h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((skill) => (
              <span
                key={skill}
                className="rounded-[3px] border border-[#e4e4e7] px-2 py-[2px] text-[10.5px] text-[#3f3f46]"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>
      )}

      {languages.length > 0 && (
        <section className="mt-5 border-t border-[#efeff1] pt-4">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Languages
          </h2>
          <p className="mt-2 text-[11.5px] leading-[1.6] text-[#3f3f46]">
            {languages.join("  ·  ")}
          </p>
        </section>
      )}

      {details.length > 0 && (
        <section className="mt-5 border-t border-[#efeff1] pt-4">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#71717a]">
            Personal Details
          </h2>
          <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
            {details.map(({ label, value }) => (
              <div key={label} className="flex gap-1.5 text-[11.5px] leading-[17px]">
                <dt className="text-[#71717a]">{label}:</dt>
                <dd className="text-[#27272a]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Professional
// ---------------------------------------------------------------------------

function ProfessionalTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);
  const details = personalDetails(resume);
  const experiences = visibleExperiences(resume);
  const education = visibleEducation(resume);

  return (
    <div className="text-[#18181b]">
      <header className="flex items-center justify-between gap-5 bg-[#1f2937] px-[27px] py-6 text-white">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold leading-[32px] tracking-[-0.01em]">
            {personal.fullName.trim() || "Your Name"}
          </h1>
          {personal.profession.trim() && (
            <p
              className="mt-[2px] text-[12.5px] font-medium"
              style={{ color: accentTint(accent, 1) }}
            >
              {personal.profession}
            </p>
          )}
          <div
            className="mt-2.5 h-[2px] w-10"
            style={{ backgroundColor: accent }}
          />
          {contacts.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {contacts.map(({ icon: Icon, value }) => (
                <span
                  key={value}
                  className="inline-flex items-center gap-1.5 text-[10.5px] leading-[15px] text-[#e5e7eb]"
                >
                  <Icon className="h-[11px] w-[11px] text-[#9ca3af]" strokeWidth={1.8} />
                  {value}
                </span>
              ))}
            </div>
          )}
        </div>
        {personal.photo && (
          <ResumePhoto
            personal={personal}
            accent={accent}
            className="h-[74px] w-[74px] shrink-0 rounded-lg ring-2 ring-white/25"
          />
        )}
      </header>

      <div className="px-[27px] pb-9 pt-5">
        {summary.trim() && (
          <section>
            <h2
              className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
              style={{ borderColor: accent }}
            >
              Professional Summary
            </h2>
            <p className="mt-2 whitespace-pre-line text-[12.5px] leading-[1.65] text-[#27272a]">
              {summary}
            </p>
          </section>
        )}

        {experiences.length > 0 && (
          <section className="mt-5">
            <h2
              className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
              style={{ borderColor: accent }}
            >
              Professional Experience
            </h2>
            <div className="mt-2.5 space-y-[12px]">
              {experiences.map((experience) => (
                <div key={experience.id}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                      {[experience.jobTitle, experience.company]
                        .filter(Boolean)
                        .join(" — ")}
                    </p>
                    <p className="shrink-0 text-[10.5px] text-[#71717a]">
                      {dateRange(
                        experience.startDate,
                        experience.endDate,
                        experience.current,
                      )}
                    </p>
                  </div>
                  {experience.description && (
                    <p className="mt-[3px] whitespace-pre-line text-[11.5px] leading-[1.65] text-[#3f3f46]">
                      {experience.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {education.length > 0 && (
          <section className="mt-5">
            <h2
              className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
              style={{ borderColor: accent }}
            >
              Education
            </h2>
            <div className="mt-2.5 space-y-[9px]">
              {education.map((entry) => (
                <div key={entry.id} className="flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[12.5px] font-semibold leading-[19px] text-[#18181b]">
                      {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                        entry.school}
                    </p>
                    <p className="text-[11px] text-[#71717a]">
                      {[entry.school, entry.grade && `Grade: ${entry.grade}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <p className="shrink-0 text-[10.5px] text-[#71717a]">
                    {dateRange(entry.startDate, entry.endDate, entry.current)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {(skills.length > 0 || languages.length > 0) && (
          <div className="mt-5 grid grid-cols-2 gap-6">
            {skills.length > 0 && (
              <section>
                <h2
                  className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
                  style={{ borderColor: accent }}
                >
                  Skills
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-[3px] px-2 py-[2px] text-[10.5px] font-medium"
                      style={{
                        backgroundColor: accentTint(accent, 0.12),
                        color: accent,
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>
            )}
            {languages.length > 0 && (
              <section>
                <h2
                  className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
                  style={{ borderColor: accent }}
                >
                  Languages
                </h2>
                <p className="mt-2 text-[11.5px] leading-[1.65] text-[#3f3f46]">
                  {languages.join(" · ")}
                </p>
              </section>
            )}
          </div>
        )}

        {details.length > 0 && (
          <section className="mt-5">
            <h2
              className="border-b-2 pb-1 text-[11.5px] font-bold uppercase tracking-[0.1em] text-[#1f2937]"
              style={{ borderColor: accent }}
            >
              Personal Details
            </h2>
            <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
              {details.map(({ label, value }) => (
                <div key={label} className="flex gap-1.5 text-[11.5px] leading-[17px]">
                  <dt className="font-medium text-[#52525b]">{label}:</dt>
                  <dd className="text-[#27272a]">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Elegant
// ---------------------------------------------------------------------------

function ElegantTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);
  const details = personalDetails(resume);
  const experiences = visibleExperiences(resume);
  const education = visibleEducation(resume);

  return (
    <div
      className="px-[30px] pb-10 pt-9 text-[#292524]"
      style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
    >
      <header className="text-center">
        {personal.photo && (
          <ResumePhoto
            personal={personal}
            accent={accent}
            className="mx-auto mb-3 h-[62px] w-[62px] rounded-full"
            style={{ border: `1px solid ${accentTint(accent, 0.5)}` }}
          />
        )}
        <h1
          className="text-[31px] font-normal leading-[36px] tracking-[0.01em]"
          style={{ color: accent }}
        >
          {personal.fullName.trim() || "Your Name"}
        </h1>
        {personal.profession.trim() && (
          <p className="mt-[3px] text-[12.5px] italic tracking-[0.03em] text-[#57534e]">
            {personal.profession}
          </p>
        )}
        {contacts.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[10.5px] text-[#57534e]">
            {contacts.map(({ value }, index) => (
              <span key={value} className="flex items-center gap-2">
                {index > 0 && <span style={{ color: accent }}>•</span>}
                {value}
              </span>
            ))}
          </div>
        )}
      </header>

      <div
        className="mt-5 border-y-[3px] border-double py-0.5"
        style={{ borderColor: accentTint(accent, 0.5) }}
      />

      {summary.trim() && (
        <section className="mt-4">
          <h2
            className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
            style={{ color: accent }}
          >
            Profile
          </h2>
          <p className="mt-2 whitespace-pre-line text-center text-[12px] leading-[1.75] text-[#44403c]">
            {summary}
          </p>
        </section>
      )}

      {experiences.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
            style={{ color: accent }}
          >
            Experience
          </h2>
          <div className="mt-3 space-y-[13px]">
            {experiences.map((experience) => (
              <div key={experience.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[12.5px] font-semibold leading-[19px] text-[#1c1917]">
                    {[experience.jobTitle, experience.company]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  <p className="shrink-0 text-[10.5px] italic text-[#78716c]">
                    {dateRange(
                      experience.startDate,
                      experience.endDate,
                      experience.current,
                    )}
                  </p>
                </div>
                {experience.description && (
                  <p className="mt-[3px] whitespace-pre-line text-[11.5px] leading-[1.7] text-[#44403c]">
                    {experience.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
            style={{ color: accent }}
          >
            Education
          </h2>
          <div className="mt-3 space-y-[10px]">
            {education.map((entry) => (
              <div key={entry.id} className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold leading-[19px] text-[#1c1917]">
                    {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                      entry.school}
                  </p>
                  <p className="text-[11px] italic text-[#78716c]">
                    {[entry.school, entry.grade && `Grade: ${entry.grade}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p className="shrink-0 text-[10.5px] italic text-[#78716c]">
                  {dateRange(entry.startDate, entry.endDate, entry.current)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(skills.length > 0 || languages.length > 0) && (
        <div className="mt-5 grid grid-cols-2 gap-6">
          {skills.length > 0 && (
            <section>
              <h2
                className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
                style={{ color: accent }}
              >
                Skills
              </h2>
              <p className="mt-2 text-center text-[11.5px] leading-[1.8] text-[#44403c]">
                {skills.join(" · ")}
              </p>
            </section>
          )}
          {languages.length > 0 && (
            <section>
              <h2
                className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
                style={{ color: accent }}
              >
                Languages
              </h2>
              <p className="mt-2 text-center text-[11.5px] leading-[1.8] text-[#44403c]">
                {languages.join(" · ")}
              </p>
            </section>
          )}
        </div>
      )}

      {details.length > 0 && (
        <section className="mt-5">
          <h2
            className="text-center text-[10px] font-bold uppercase tracking-[0.24em]"
            style={{ color: accent }}
          >
            Personal Details
          </h2>
          <dl className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-1">
            {details.map(({ label, value }) => (
              <div key={label} className="flex gap-1.5 text-[11px] leading-[17px]">
                <dt className="text-[#78716c]">{label}:</dt>
                <dd className="text-[#44403c]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dark
// ---------------------------------------------------------------------------

function DarkTemplate({ resume, accent }: TemplateProps) {
  const { personal, summary } = resume;
  const contacts = contactItems(resume);
  const skills = skillList(resume.skills);
  const languages = languageList(resume.languages);
  const details = personalDetails(resume);
  const experiences = visibleExperiences(resume);
  const education = visibleEducation(resume);

  const headingClass =
    "flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em]";

  return (
    <div className="bg-[#0f172a] px-[26px] pb-9 pt-8 text-[#e2e8f0]">
      <header className="flex items-center justify-between gap-5 border-b border-[#1e293b] pb-5">
        <div className="min-w-0">
          <h1 className="text-[27px] font-bold leading-[33px] tracking-[-0.02em] text-white">
            {personal.fullName.trim() || "Your Name"}
          </h1>
          {personal.profession.trim() && (
            <p
              className="mt-[3px] text-[12.5px] font-medium"
              style={{ color: accent }}
            >
              {personal.profession}
            </p>
          )}
          {contacts.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {contacts.map(({ icon: Icon, value }) => (
                <span
                  key={value}
                  className="inline-flex items-center gap-1.5 text-[10.5px] leading-[15px] text-[#94a3b8]"
                >
                  <Icon className="h-[11px] w-[11px] text-[#64748b]" strokeWidth={1.8} />
                  {value}
                </span>
              ))}
            </div>
          )}
        </div>
        {personal.photo && (
          <ResumePhoto
            personal={personal}
            accent={accent}
            className="h-[72px] w-[72px] shrink-0 rounded-full"
            style={{ boxShadow: `0 0 0 3px ${accentTint(accent, 0.5)}` }}
          />
        )}
      </header>

      {summary.trim() && (
        <section className="mt-5">
          <h2 className={headingClass} style={{ color: accent }}>
            <span
              className="h-[2px] w-4 rounded-full"
              style={{ backgroundColor: accent }}
            />
            Profile
          </h2>
          <p className="mt-2 whitespace-pre-line text-[12px] leading-[1.7] text-[#cbd5e1]">
            {summary}
          </p>
        </section>
      )}

      {experiences.length > 0 && (
        <section className="mt-5 border-t border-[#1e293b] pt-4">
          <h2 className={headingClass} style={{ color: accent }}>
            <span
              className="h-[2px] w-4 rounded-full"
              style={{ backgroundColor: accent }}
            />
            Experience
          </h2>
          <div className="mt-2.5 space-y-[13px]">
            {experiences.map((experience) => (
              <div key={experience.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-[12.5px] font-semibold leading-[19px] text-white">
                    {[experience.jobTitle, experience.company]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  <p className="shrink-0 text-[10.5px] text-[#64748b]">
                    {dateRange(
                      experience.startDate,
                      experience.endDate,
                      experience.current,
                    )}
                  </p>
                </div>
                {experience.description && (
                  <p className="mt-[3px] whitespace-pre-line text-[11.5px] leading-[1.65] text-[#94a3b8]">
                    {experience.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {education.length > 0 && (
        <section className="mt-5 border-t border-[#1e293b] pt-4">
          <h2 className={headingClass} style={{ color: accent }}>
            <span
              className="h-[2px] w-4 rounded-full"
              style={{ backgroundColor: accent }}
            />
            Education
          </h2>
          <div className="mt-2.5 space-y-[10px]">
            {education.map((entry) => (
              <div key={entry.id} className="flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[12.5px] font-semibold leading-[19px] text-white">
                    {[entry.degree, entry.field].filter(Boolean).join(", ") ||
                      entry.school}
                  </p>
                  <p className="text-[11px] text-[#94a3b8]">
                    {[entry.school, entry.grade && `Grade: ${entry.grade}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <p className="shrink-0 text-[10.5px] text-[#64748b]">
                  {dateRange(entry.startDate, entry.endDate, entry.current)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {(skills.length > 0 || languages.length > 0) && (
        <div className="mt-5 grid grid-cols-2 gap-6 border-t border-[#1e293b] pt-4">
          {skills.length > 0 && (
            <section>
              <h2 className={headingClass} style={{ color: accent }}>
                Skills
              </h2>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border px-2.5 py-[2px] text-[10px] font-medium"
                    style={{
                      borderColor: accentTint(accent, 0.4),
                      backgroundColor: accentTint(accent, 0.12),
                      color: "#e2e8f0",
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}
          {languages.length > 0 && (
            <section>
              <h2 className={headingClass} style={{ color: accent }}>
                Languages
              </h2>
              <p className="mt-2 text-[11px] leading-[1.7] text-[#94a3b8]">
                {languages.join(" · ")}
              </p>
            </section>
          )}
        </div>
      )}

      {details.length > 0 && (
        <section className="mt-5 border-t border-[#1e293b] pt-4">
          <h2 className={headingClass} style={{ color: accent }}>
            Personal Details
          </h2>
          <dl className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1">
            {details.map(({ label, value }) => (
              <div key={label} className="flex gap-1.5 text-[11px] leading-[17px]">
                <dt className="text-[#64748b]">{label}:</dt>
                <dd className="text-[#cbd5e1]">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------

const TEMPLATE_COMPONENTS: Record<
  TemplateId,
  (props: TemplateProps) => JSX.Element
> = {
  classic: ClassicTemplate,
  modern: ModernTemplate,
  minimal: MinimalTemplate,
  professional: ProfessionalTemplate,
  elegant: ElegantTemplate,
  dark: DarkTemplate,
};

export function TemplateCanvas({
  template,
  resume,
  accent,
}: {
  template: TemplateId;
  resume: Resume;
  accent: string;
}) {
  const Component = TEMPLATE_COMPONENTS[template] ?? ClassicTemplate;
  return <Component resume={resume} accent={accent} />;
}
