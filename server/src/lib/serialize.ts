import type { Education, Experience, Resume, User } from "@prisma/client";
import { planIdFromEnum } from "../config/plans";

export function serializeUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    plan: planIdFromEnum(user.plan),
    aiCredits: user.aiCredits,
    emailVerified: Boolean(user.emailVerifiedAt),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

type ResumeWithSections = Resume & {
  experiences: Experience[];
  education: Education[];
};

/**
 * Returns the shape the React client already uses for a resume, with personal
 * information nested under `personal`.
 */
export function serializeResume(resume: ResumeWithSections) {
  return {
    id: resume.id,
    title: resume.title,
    isPublic: resume.isPublic,
    template: resume.template,
    accent: resume.accent,
    createdAt: resume.createdAt,
    updatedAt: resume.updatedAt,
    personal: {
      photo: resume.photoUrl ?? "",
      photoCutout: resume.photoCutoutUrl ?? "",
      photoBg: resume.photoBg === "accent" || resume.photoBg === "white"
        ? resume.photoBg
        : "original",
      fullName: resume.fullName,
      email: resume.email,
      phone: resume.phone,
      location: resume.location,
      profession: resume.profession,
      linkedin: resume.linkedin,
      website: resume.website,
      dob: resume.dob,
      gender: resume.gender,
      maritalStatus: resume.maritalStatus,
      nationality: resume.nationality,
    },
    summary: resume.summary,
    skills: resume.skills,
    languages: resume.languages,
    experiences: resume.experiences.map((experience) => ({
      id: experience.id,
      company: experience.company,
      jobTitle: experience.jobTitle,
      startDate: experience.startDate ?? "",
      endDate: experience.endDate ?? "",
      current: experience.current,
      description: experience.description,
    })),
    education: resume.education.map((entry) => ({
      id: entry.id,
      school: entry.school,
      degree: entry.degree,
      field: entry.field,
      startDate: entry.startDate ?? "",
      endDate: entry.endDate ?? "",
      current: entry.current,
      grade: entry.grade,
      description: entry.description,
    })),
  };
}
