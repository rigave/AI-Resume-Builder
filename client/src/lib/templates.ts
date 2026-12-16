export type TemplateId =
  | "classic"
  | "modern"
  | "minimal"
  | "professional"
  | "elegant"
  | "dark";

export type ResumeTemplate = {
  id: TemplateId;
  name: string;
  description: string;
  tag: string;
};

export const RESUME_TEMPLATES: ResumeTemplate[] = [
  {
    id: "classic",
    name: "Classic",
    description: "Centered header with clean, balanced sections.",
    tag: "ATS friendly",
  },
  {
    id: "modern",
    name: "Modern",
    description: "Colour sidebar for contact details and skills.",
    tag: "Popular",
  },
  {
    id: "minimal",
    name: "Minimal",
    description: "Quiet typography with plenty of white space.",
    tag: "Clean",
  },
  {
    id: "professional",
    name: "Professional",
    description: "Corporate header band with strong section rules.",
    tag: "Recruiter pick",
  },
  {
    id: "elegant",
    name: "Elegant",
    description: "Serif type with refined, understated details.",
    tag: "Timeless",
  },
  {
    id: "dark",
    name: "Dark",
    description: "Bold dark canvas with vivid accents.",
    tag: "Stand out",
  },
];

export const ACCENT_COLORS = [
  { name: "MG Violet", value: "#7209b7" },
  { name: "Emerald", value: "#059669" },
  { name: "Berry", value: "#f72585" },
  { name: "Rose", value: "#e11d48" },
  { name: "Amber", value: "#d97706" },
  { name: "Teal", value: "#0d9488" },
  { name: "Indigo", value: "#4f46e5" },
  { name: "Graphite", value: "#334155" },
];

export function templateById(id: string): ResumeTemplate {
  return (
    RESUME_TEMPLATES.find((template) => template.id === id) ??
    RESUME_TEMPLATES[0]
  );
}

export function isTemplateId(value: string): value is TemplateId {
  return RESUME_TEMPLATES.some((template) => template.id === value);
}

/** Converts a hex colour to `rgba()` so templates can build soft tints. */
export function accentTint(hex: string, alpha: number) {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!match) return `rgba(114, 9, 183, ${alpha})`;
  const [, r, g, b] = match;
  return `rgba(${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}, ${alpha})`;
}
