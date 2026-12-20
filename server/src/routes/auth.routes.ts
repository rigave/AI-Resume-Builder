import { Router } from "express";
import bcrypt from "bcryptjs";
import rateLimit from "express-rate-limit";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { OAuth2Client, type TokenPayload } from "google-auth-library";
import { z } from "zod";
import { env } from "../env";
import { prisma } from "../lib/prisma";
import { ApiError, asyncHandler } from "../lib/errors";
import { signToken } from "../lib/jwt";
import { serializeUser } from "../lib/serialize";
import {
  assertEmailConfigured,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "../lib/email";
import { requireAuth } from "../middleware/auth";
import { PLANS } from "../config/plans";

const router = Router();

const VERIFICATION_TTL_MS = 15 * 60 * 1000;
const RESET_TTL_MS = 30 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_VERIFICATION_ATTEMPTS = 5;

const signupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(72),
});

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
});

const verifyEmailSchema = emailSchema.extend({
  code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

const resetPasswordSchema = z.object({
  token: z.string().trim().min(32).max(200),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

const googleAuthSchema = z.object({
  credential: z.string().trim().min(20).max(5000),
});

const googleClient = new OAuth2Client();

const authActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      message: "Too many attempts. Please wait a few minutes and try again.",
    });
  },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      message: "Too many sign-up attempts. Please try again later.",
    });
  },
});

function generateVerificationCode() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

/**
 * Verification codes are short, so store an HMAC rather than the code itself.
 * The key is the server's JWT secret, which never leaves the backend.
 */
function hashVerificationCode(userId: string, code: string) {
  return createHmac("sha256", env.JWT_SECRET)
    .update(`${userId}:${code}`)
    .digest("hex");
}

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function safeEqualHex(left: string, right: string) {
  if (!left || !right) return false;
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

function developmentCode(code: string) {
  return env.NODE_ENV === "production" ? undefined : code;
}

async function createVerificationCode(userId: string) {
  const code = generateVerificationCode();
  const now = new Date();

  await prisma.user.update({
    where: { id: userId },
    data: {
      emailVerificationCodeHash: hashVerificationCode(userId, code),
      emailVerificationExpiresAt: new Date(now.getTime() + VERIFICATION_TTL_MS),
      emailVerificationSentAt: now,
      emailVerificationAttempts: 0,
    },
  });

  return code;
}

router.post(
  "/signup",
  signupLimiter,
  asyncHandler(async (req, res) => {
    const body = signupSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: body.email },
    });
    if (existing) {
      throw new ApiError(409, "An account with this email already exists");
    }

    assertEmailConfigured();

    const passwordHash = await bcrypt.hash(body.password, 10);
    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash,
        aiCredits: PLANS.free.aiCredits,
      },
    });

    try {
      const code = await createVerificationCode(user.id);
      const emailSent = await sendVerificationEmail({
        to: user.email,
        name: user.name,
        code,
      });

      res.status(201).json({
        requiresVerification: true,
        email: user.email,
        emailSent,
        devCode: emailSent ? undefined : developmentCode(code),
      });
    } catch (error) {
      // Do not leave an unusable half-created account behind when the email
      // provider rejects the message.
      await prisma.user.delete({ where: { id: user.id } }).catch(() => undefined);
      throw error;
    }
  }),
);

router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const body = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      throw new ApiError(401, "Invalid email or password");
    }

    if (!user.emailVerifiedAt) {
      throw new ApiError(
        403,
        "Please verify your email address before logging in.",
        { code: "EMAIL_NOT_VERIFIED", email: user.email },
      );
    }

    res.json({
      token: signToken(user.id, user.tokenVersion),
      user: serializeUser(user),
    });
  }),
);

router.post(
  "/google",
  asyncHandler(async (req, res) => {
    if (!env.GOOGLE_CLIENT_ID) {
      throw new ApiError(503, "Google sign-in is not configured on the server");
    }

    const body = googleAuthSchema.parse(req.body);

    let payload: TokenPayload | undefined;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: body.credential,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      console.error("Google token verification failed", error);
      throw new ApiError(401, "Google sign-in could not be verified. Please try again.");
    }

    if (!payload?.sub || !payload.email || payload.email_verified !== true) {
      throw new ApiError(401, "Your Google account email is not verified.");
    }

    const email = payload.email.trim().toLowerCase();
    const googleId = payload.sub;
    const avatarUrl =
      typeof payload.picture === "string" && payload.picture ? payload.picture : null;
    const name = (
      payload.name?.trim() ||
      email.split("@")[0] ||
      "MG World user"
    ).slice(0, 80);

    const existing = await prisma.user.findUnique({ where: { email } });
    let user;

    if (existing) {
      if (existing.googleId && existing.googleId !== googleId) {
        throw new ApiError(
          409,
          "This email is already linked to a different Google account",
        );
      }

      // Google has verified this email, so an unverified password account can
      // finish setup and existing verified accounts can link Google safely.
      user = await prisma.user.update({
        where: { id: existing.id },
        data: {
          googleId,
          emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
          avatarUrl: existing.avatarUrl ?? avatarUrl,
          emailVerificationCodeHash: null,
          emailVerificationExpiresAt: null,
          emailVerificationSentAt: null,
          emailVerificationAttempts: 0,
        },
      });
    } else {
      // Google-only accounts get an unguessable random password hash; they can
      // still set a password later through the forgot-password flow.
      const passwordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 10);

      user = await prisma.user.create({
        data: {
          name,
          email,
          googleId,
          passwordHash,
          avatarUrl,
          emailVerifiedAt: new Date(),
          aiCredits: PLANS.free.aiCredits,
        },
      });
    }

    res.json({
      token: signToken(user.id, user.tokenVersion),
      user: serializeUser(user),
    });
  }),
);

router.post(
  "/verify-email",
  authActionLimiter,
  asyncHandler(async (req, res) => {
    const body = verifyEmailSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (!user) {
      throw new ApiError(400, "Invalid or expired verification code");
    }
    if (user.emailVerifiedAt) {
      throw new ApiError(400, "This email is already verified. Please log in.");
    }
    if (
      !user.emailVerificationCodeHash ||
      !user.emailVerificationExpiresAt ||
      user.emailVerificationExpiresAt.getTime() < Date.now()
    ) {
      throw new ApiError(400, "This code has expired. Request a new code.");
    }
    if (user.emailVerificationAttempts >= MAX_VERIFICATION_ATTEMPTS) {
      throw new ApiError(400, "Too many incorrect codes. Request a new code.");
    }

    const expected = hashVerificationCode(user.id, body.code);
    if (!safeEqualHex(expected, user.emailVerificationCodeHash)) {
      const attempts = user.emailVerificationAttempts + 1;
      const exhausted = attempts >= MAX_VERIFICATION_ATTEMPTS;

      await prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerificationAttempts: attempts,
          ...(exhausted
            ? {
                emailVerificationCodeHash: null,
                emailVerificationExpiresAt: null,
              }
            : {}),
        },
      });

      throw new ApiError(
        400,
        exhausted
          ? "Too many incorrect codes. Request a new code."
          : "Incorrect code. Please try again.",
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerifiedAt: new Date(),
        emailVerificationCodeHash: null,
        emailVerificationExpiresAt: null,
        emailVerificationSentAt: null,
        emailVerificationAttempts: 0,
      },
    });

    res.json({
      token: signToken(updated.id, updated.tokenVersion),
      user: serializeUser(updated),
    });
  }),
);

router.post(
  "/resend-verification",
  authActionLimiter,
  asyncHandler(async (req, res) => {
    const body = emailSchema.parse(req.body);
    assertEmailConfigured();

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    let devCode: string | undefined;

    if (user && !user.emailVerifiedAt) {
      const now = Date.now();
      const lastSent = user.emailVerificationSentAt?.getTime() ?? 0;

      if (now - lastSent >= RESEND_COOLDOWN_MS) {
        const code = await createVerificationCode(user.id);
        devCode = developmentCode(code);

        try {
          await sendVerificationEmail({
            to: user.email,
            name: user.name,
            code,
          });
        } catch (error) {
          // Keep the response generic so this endpoint cannot be used to probe
          // which email addresses have accounts.
          console.error("Could not resend verification email", error);
        }
      }
    }

    res.json({
      message:
        "If an account exists for that email, we sent a new verification code.",
      devCode,
    });
  }),
);

router.post(
  "/forgot-password",
  authActionLimiter,
  asyncHandler(async (req, res) => {
    const body = emailSchema.parse(req.body);
    assertEmailConfigured();

    const user = await prisma.user.findUnique({
      where: { email: body.email },
    });

    if (user) {
      const now = Date.now();
      const lastSent = user.passwordResetSentAt?.getTime() ?? 0;

      if (now - lastSent >= RESEND_COOLDOWN_MS) {
        const token = randomBytes(32).toString("hex");

        await prisma.user.update({
          where: { id: user.id },
          data: {
            passwordResetTokenHash: hashResetToken(token),
            passwordResetExpiresAt: new Date(now + RESET_TTL_MS),
            passwordResetSentAt: new Date(now),
          },
        });

        try {
          await sendPasswordResetEmail({
            to: user.email,
            name: user.name,
            token,
          });
        } catch (error) {
          console.error("Could not send password reset email", error);
        }
      }
    }

    res.json({
      message:
        "If an account exists for that email, we sent a password reset link.",
    });
  }),
);

router.post(
  "/reset-password",
  authActionLimiter,
  asyncHandler(async (req, res) => {
    const body = resetPasswordSchema.parse(req.body);
    const tokenHash = hashResetToken(body.token);
    const now = new Date();

    const user = await prisma.user.findFirst({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { gt: now },
      },
    });

    if (!user) {
      throw new ApiError(400, "This reset link is invalid or has expired.");
    }

    const passwordHash = await bcrypt.hash(body.password, 10);
    const claimed = await prisma.user.updateMany({
      where: {
        id: user.id,
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { gt: now },
      },
      data: {
        passwordHash,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
        passwordResetSentAt: null,
        // Receiving the reset email proves ownership, so this also verifies
        // accounts that never completed the signup step.
        emailVerifiedAt: user.emailVerifiedAt ?? now,
        tokenVersion: { increment: 1 },
      },
    });

    if (claimed.count !== 1) {
      throw new ApiError(400, "This reset link is invalid or has expired.");
    }

    const updated = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    res.json({
      token: signToken(updated.id, updated.tokenVersion),
      user: serializeUser(updated),
    });
  }),
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: serializeUser(req.user!) });
  }),
);

export default router;
