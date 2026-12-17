export type PlanId = "free" | "pro" | "premium";

/** How the background behind a photo is rendered in the templates. */
export type PhotoBackground = "original" | "accent" | "white";

export type PersonalInfo = {
  photo: string;
  /** Transparent cut-out of `photo`, generated on demand in the editor. */
  photoCutout: string;
  photoBg: PhotoBackground;
  fullName: string;
  email: string;
  phone: string;
  location: string;
  profession: string;
  linkedin: string;
  website: string;
  dob: string;
  gender: string;
  maritalStatus: string;
  nationality: string;
};

export type Experience = {
  id: string;
  company: string;
  jobTitle: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  current: boolean;
  grade: string;
  description: string;
};

export type Resume = {
  id: string;
  title: string;
  isPublic: boolean;
  template: string;
  accent: string;
  createdAt: string;
  updatedAt: string;
  personal: PersonalInfo;
  summary: string;
  skills: string[];
  languages: string[];
  experiences: Experience[];
  education: Education[];
};

/** Dashboard list payload — photos and sections are fetched per resume. */
export type ResumeSummary = Pick<
  Resume,
  "id" | "title" | "isPublic" | "template" | "accent" | "createdAt" | "updatedAt"
>;

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  plan: PlanId;
  aiCredits: number;
  emailVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
};

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createExperience(): Experience {
  return {
    id: makeId(),
    company: "",
    jobTitle: "",
    startDate: "",
    endDate: "",
    current: false,
    description: "",
  };
}

export function createEducation(): Education {
  return {
    id: makeId(),
    school: "",
    degree: "",
    field: "",
    startDate: "",
    endDate: "",
    current: false,
    grade: "",
    description: "",
  };
}

export function displayName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}
