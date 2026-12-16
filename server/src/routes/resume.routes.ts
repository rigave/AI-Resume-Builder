import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { ApiError, asyncHandler } from "../lib/errors";
import { serializeResume } from "../lib/serialize";
import { requireAuth } from "../middleware/auth";
import { PLANS, planIdFromEnum } from "../config/plans";

const router = Router();

router.use(requireAuth);

const experienceSchema = z.object({
  id: z.string().max(64).optional(),
  company: z.string().max(120).default(""),
  jobTitle: z.string().max(120).default(""),
  startDate: z.string().max(20).default(""),
  endDate: z.string().max(20).default(""),
  current: z.boolean().default(false),
  description: z.string().max(5000).default(""),
});

const educationSchema = z.object({
  id: z.string().max(64).optional(),
  school: z.string().max(160).default(""),
  degree: z.string().max(160).default(""),
  field: z.string().max(160).default(""),
  startDate: z.string().max(20).default(""),
  endDate: z.string().max(20).default(""),
  current: z.boolean().default(false),
  grade: z.string().max(60).default(""),
  description: z.string().max(2000).default(""),
});

const personalSchema = z.object({
  // Data URLs produced in the browser: a 512px WebP headshot plus an optional
  // transparent cut-out for background removal.
  photo: z.string().max(4_000_000).default(""),
  photoCutout: z.string().max(4_000_000).default(""),
  photoBg: z.enum(["original", "accent", "white"]).default("original"),
  fullName: z.string().max(120).default(""),
  email: z.string().max(200).default(""),
  phone: z.string().max(50).default(""),
  location: z.string().max(160).default(""),
  profession: z.string().max(120).default(""),
  linkedin: z.string().max(300).default(""),
  website: z.string().max(300).default(""),
  dob: z.string().max(20).default(""),
  gender: z.string().max(40).default(""),
  maritalStatus: z.string().max(40).default(""),
  nationality: z.string().max(80).default(""),
});

const createResumeSchema = z.object({
  title: z.string().trim().min(1).max(120).default("Untitled Resume"),
});

const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  isPublic: z.boolean().optional(),
  template: z.string().max(40).optional(),
  accent: z.string().max(30).optional(),
  personal: personalSchema.partial().optional(),
  summary: z.string().max(5000).optional(),
  skills: z.array(z.string().max(80)).max(60).optional(),
  languages: z.array(z.string().max(80)).max(30).optional(),
  experiences: z.array(experienceSchema).max(30).optional(),
  education: z.array(educationSchema).max(20).optional(),
});

const resumeInclude = {
  experiences: { orderBy: { order: "asc" as const } },
  education: { orderBy: { order: "asc" as const } },
};

/**
 * The dashboard only needs card metadata. Selecting explicitly keeps photo
 * data URLs out of the list response.
 */
const resumeListSelect = {
  id: true,
  title: true,
  isPublic: true,
  template: true,
  accent: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.ResumeSelect;

type PartialPersonal = z.infer<ReturnType<typeof personalSchema.partial>>;

function personalToData(personal: PartialPersonal): Prisma.ResumeUpdateInput {
  const data: Prisma.ResumeUpdateInput = {};

  if (personal.photo !== undefined) data.photoUrl = personal.photo || null;
  if (personal.photoCutout !== undefined) {
    data.photoCutoutUrl = personal.photoCutout || null;
  }
  if (personal.photoBg !== undefined) data.photoBg = personal.photoBg;
  if (personal.fullName !== undefined) data.fullName = personal.fullName;
  if (personal.email !== undefined) data.email = personal.email;
  if (personal.phone !== undefined) data.phone = personal.phone;
  if (personal.location !== undefined) data.location = personal.location;
  if (personal.profession !== undefined) data.profession = personal.profession;
  if (personal.linkedin !== undefined) data.linkedin = personal.linkedin;
  if (personal.website !== undefined) data.website = personal.website;
  if (personal.dob !== undefined) data.dob = personal.dob;
  if (personal.gender !== undefined) data.gender = personal.gender;
  if (personal.maritalStatus !== undefined) {
    data.maritalStatus = personal.maritalStatus;
  }
  if (personal.nationality !== undefined) data.nationality = personal.nationality;

  return data;
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const resumes = await prisma.resume.findMany({
      where: { userId: req.user!.id },
      select: resumeListSelect,
      orderBy: { updatedAt: "desc" },
    });

    res.json({ resumes });
  }),
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const body = createResumeSchema.parse(req.body);
    const plan = PLANS[planIdFromEnum(req.user!.plan)];

    if (plan.maxResumes !== -1) {
      const count = await prisma.resume.count({
        where: { userId: req.user!.id },
      });
      if (count >= plan.maxResumes) {
        throw new ApiError(
          403,
          `Your ${plan.name} plan allows ${plan.maxResumes} resume${
            plan.maxResumes === 1 ? "" : "s"
          }. Upgrade to add more.`,
        );
      }
    }

    const resume = await prisma.resume.create({
      data: {
        userId: req.user!.id,
        title: body.title,
        email: req.user!.email,
        fullName: req.user!.name,
        accent: "#7209b7",
      },
      include: resumeInclude,
    });

    res.status(201).json({ resume: serializeResume(resume) });
  }),
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const resume = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
      include: resumeInclude,
    });

    if (!resume) throw new ApiError(404, "Resume not found");

    res.json({ resume: serializeResume(resume) });
  }),
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const body = updateResumeSchema.parse(req.body);

    const existing = await prisma.resume.findFirst({
      where: { id: req.params.id, userId: req.user!.id },
      select: { id: true },
    });
    if (!existing) throw new ApiError(404, "Resume not found");

    const { personal, experiences, education, ...fields } = body;

    // Neon can take several seconds to wake, so give the interactive
    // transaction more headroom than Prisma's 2s/5s defaults.
    await prisma.$transaction(
      async (tx) => {
        await tx.resume.update({
          where: { id: existing.id },
          data: {
            ...fields,
            ...(personal ? personalToData(personal) : {}),
          },
        });

        if (experiences) {
          await tx.experience.deleteMany({ where: { resumeId: existing.id } });
          if (experiences.length > 0) {
            await tx.experience.createMany({
              data: experiences.map((experience, index) => ({
                resumeId: existing.id,
                company: experience.company,
                jobTitle: experience.jobTitle,
                startDate: experience.startDate || null,
                endDate: experience.endDate || null,
                current: experience.current,
                description: experience.description,
                order: index,
              })),
            });
          }
        }

        if (education) {
          await tx.education.deleteMany({ where: { resumeId: existing.id } });
          if (education.length > 0) {
            await tx.education.createMany({
              data: education.map((entry, index) => ({
                resumeId: existing.id,
                school: entry.school,
                degree: entry.degree,
                field: entry.field,
                startDate: entry.startDate || null,
                endDate: entry.endDate || null,
                current: entry.current,
                grade: entry.grade,
                description: entry.description,
                order: index,
              })),
            });
          }
        }
      },
      { maxWait: 15_000, timeout: 30_000 },
    );

    const resume = await prisma.resume.findUniqueOrThrow({
      where: { id: existing.id },
      include: resumeInclude,
    });

    res.json({ resume: serializeResume(resume) });
  }),
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    const deleted = await prisma.resume.deleteMany({
      where: { id: req.params.id, userId: req.user!.id },
    });

    if (deleted.count === 0) throw new ApiError(404, "Resume not found");

    res.status(204).send();
  }),
);

export default router;
