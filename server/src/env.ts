import "dotenv/config";
import { z } from "zod";

const optionalSecret = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().optional(),
);

const envSchema = z.object({
  // Fail closed: if NODE_ENV is omitted in deployment, treat it as production
  // so development-only email codes are never exposed.
  NODE_ENV: z.enum(["development", "test", "production"]).default("production"),
  // Injected by Render at runtime; used to keep development-only email codes
  // disabled in hosted deployments even if NODE_ENV is misconfigured.
  RENDER: optionalSecret,
  RENDER_GIT_COMMIT: optionalSecret,
  PORT: z.coerce.number().int().positive().default(5001),
  CLIENT_URL: z.string().default("http://localhost:5173"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  DIRECT_URL: z.string().optional(),

  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  JWT_EXPIRES_IN: z.string().default("7d"),

  // Google Identity Services client ID used to verify Google sign-in ID tokens.
  GOOGLE_CLIENT_ID: optionalSecret,

  // SendGrid (through Nodemailer) delivers verification codes and password
  // reset links via its HTTPS API, avoiding outbound SMTP restrictions.
  SENDGRID_API_KEY: optionalSecret,
  EMAIL_FROM: z.string().default(""),

  OPENROUTER_API_KEY: optionalSecret,
  OPENROUTER_MODEL: z.string().default("openai/gpt-4o-mini"),

  RAZORPAY_KEY_ID: optionalSecret,
  RAZORPAY_KEY_SECRET: optionalSecret,
  RAZORPAY_WEBHOOK_SECRET: optionalSecret,
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("Invalid environment variables:");
  console.error(parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
