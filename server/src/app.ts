import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./env";
import { createCorsOrigin } from "./lib/cors";
import authRoutes from "./routes/auth.routes";
import resumeRoutes from "./routes/resume.routes";
import aiRoutes from "./routes/ai.routes";
import billingRoutes, { razorpayWebhook } from "./routes/billing.routes";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.set("trust proxy", 1);
  // API responses are user-specific, so never let a browser or proxy cache them.
  app.set("etag", false);
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.use(helmet());
  if (env.NODE_ENV === "production" && env.CLIENT_URL.includes("localhost")) {
    console.warn(
      "[cors] CLIENT_URL still points at localhost. Set it to the deployed frontend origin.",
    );
  }
  app.use(
    cors({
      origin: createCorsOrigin(env.CLIENT_URL),
      credentials: true,
    }),
  );
  app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));

  // Razorpay signs the raw body, so this must be registered before express.json().
  app.post(
    "/api/billing/webhook",
    express.raw({ type: "application/json" }),
    razorpayWebhook,
  );

  app.use(express.json({ limit: "5mb" }));

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        message: "Too many requests. Please wait a few minutes and try again.",
      });
    },
  });

  const aiLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        message: "Too many AI requests. Please wait a minute and try again.",
      });
    },
  });

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      uptime: process.uptime(),
      commit: env.RENDER_GIT_COMMIT?.slice(0, 7) ?? "local",
      environment: env.NODE_ENV,
      emailConfigured: Boolean(env.SENDGRID_API_KEY && env.EMAIL_FROM),
      googleConfigured: Boolean(env.GOOGLE_CLIENT_ID),
    });
  });

  app.use("/api/auth", authLimiter, authRoutes);
  app.use("/api/resumes", resumeRoutes);
  app.use("/api/ai", aiLimiter, aiRoutes);
  app.use("/api/billing", billingRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
