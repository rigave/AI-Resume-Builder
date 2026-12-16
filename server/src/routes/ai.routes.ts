import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { ApiError, asyncHandler } from "../lib/errors";
import { generateText } from "../lib/openrouter";
import { consumeAiCredit, refundAiCredit } from "../services/ai.service";
import { requireAuth } from "../middleware/auth";
import { planIdFromEnum } from "../config/plans";

const router = Router();

router.use(requireAuth);

const summarySchema = z.object({
  profession: z.string().trim().min(2).max(120),
  experience: z.string().trim().max(2000).optional(),
  skills: z.string().trim().max(1000).optional(),
  draft: z.string().trim().max(3000).optional(),
});

const jobDescriptionSchema = z.object({
  jobTitle: z.string().trim().min(2).max(120),
  company: z.string().trim().max(120).optional(),
  skills: z.string().trim().max(1000).optional(),
  draft: z.string().trim().max(3000).optional(),
});

async function aiState(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  return {
    aiCredits: user.aiCredits,
    plan: planIdFromEnum(user.plan),
  };
}

router.post(
  "/summary",
  asyncHandler(async (req, res) => {
    const body = summarySchema.parse(req.body);

    await consumeAiCredit(req.user!);

    try {
      const text = await generateText(
        [
          {
            role: "system",
            content:
              "You are an expert resume writer. Write concise, ATS-friendly professional summaries. " +
              "Use 3 to 4 sentences, plain text only, with no markdown, headings, bullet points, or quotation marks. " +
              "Do not use first-person pronouns such as 'I' or 'my'. Focus on impact, skills, and years of experience.",
          },
          {
            role: "user",
            content: [
              `Profession: ${body.profession}`,
              body.experience ? `Experience: ${body.experience}` : "",
              body.skills ? `Key skills: ${body.skills}` : "",
              body.draft ? `Existing draft to improve: ${body.draft}` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        ],
        { maxTokens: 350, temperature: 0.7 },
      );

      res.json({ text, ...(await aiState(req.user!.id)) });
    } catch (error) {
      await refundAiCredit(req.user!.id);
      throw error;
    }
  }),
);

router.post(
  "/job-description",
  asyncHandler(async (req, res) => {
    const body = jobDescriptionSchema.parse(req.body);

    await consumeAiCredit(req.user!);

    try {
      const text = await generateText(
        [
          {
            role: "system",
            content:
              "You write resume job descriptions for a work-history entry. " +
              "Return 3 to 4 achievement-focused sentences in the past tense, plain text only, " +
              "with no markdown, headings, bullet characters, or quotation marks. " +
              "Include plausible, specific responsibilities and measurable outcomes without inventing employer names.",
          },
          {
            role: "user",
            content: [
              `Job title: ${body.jobTitle}`,
              body.company ? `Company: ${body.company}` : "",
              body.skills ? `Skills or tools used: ${body.skills}` : "",
              body.draft ? `Existing draft to improve: ${body.draft}` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          },
        ],
        { maxTokens: 300, temperature: 0.7 },
      );

      res.json({ text, ...(await aiState(req.user!.id)) });
    } catch (error) {
      await refundAiCredit(req.user!.id);
      throw error;
    }
  }),
);

export default router;
