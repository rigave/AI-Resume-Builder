import { Router } from "express";
import type { Request, Response } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { env } from "../env";
import { ApiError, asyncHandler } from "../lib/errors";
import {
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
} from "../lib/razorpay";
import { serializeUser } from "../lib/serialize";
import { requireAuth } from "../middleware/auth";
import {
  BILLING_CYCLES,
  PAID_PLAN_IDS,
  PLANS,
  planIdFromEnum,
} from "../config/plans";
import {
  billingCycleEnumFor,
  fulfillOrder,
  planEnumFor,
} from "../services/payment.service";

const router = Router();

const orderSchema = z.object({
  planId: z.enum(PAID_PLAN_IDS),
  billingCycle: z.enum(BILLING_CYCLES).default("monthly"),
});

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

router.get("/plans", (_req, res) => {
  res.json({ plans: Object.values(PLANS) });
});

router.get(
  "/subscription",
  requireAuth,
  asyncHandler(async (req, res) => {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.user!.id },
    });

    res.json({
      plan: planIdFromEnum(req.user!.plan),
      aiCredits: req.user!.aiCredits,
      subscription,
    });
  }),
);

router.post(
  "/order",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = orderSchema.parse(req.body);
    const plan = PLANS[body.planId];
    const amount = plan.price[body.billingCycle] * 100; // Razorpay uses paise

    if (amount <= 0) throw new ApiError(400, "This plan cannot be purchased");
    if (!env.RAZORPAY_KEY_ID) {
      throw new ApiError(503, "Razorpay is not configured on the server");
    }

    const receipt = `rcpt_${Date.now().toString(36)}_${randomUUID().slice(0, 8)}`;

    const order = await createRazorpayOrder({
      amount,
      currency: "INR",
      receipt,
      notes: {
        userId: req.user!.id,
        planId: body.planId,
        billingCycle: body.billingCycle,
      },
    });

    await prisma.payment.create({
      data: {
        userId: req.user!.id,
        plan: planEnumFor(body.planId),
        billingCycle: billingCycleEnumFor(body.billingCycle),
        amount,
        currency: "INR",
        razorpayOrderId: order.id,
      },
    });

    res.status(201).json({
      orderId: order.id,
      amount,
      currency: "INR",
      keyId: env.RAZORPAY_KEY_ID,
      planId: body.planId,
      billingCycle: body.billingCycle,
      prefill: { name: req.user!.name, email: req.user!.email },
    });
  }),
);

router.post(
  "/verify",
  requireAuth,
  asyncHandler(async (req, res) => {
    const body = verifySchema.parse(req.body);

    const payment = await prisma.payment.findUnique({
      where: { razorpayOrderId: body.razorpay_order_id },
    });
    if (!payment || payment.userId !== req.user!.id) {
      throw new ApiError(404, "Payment order not found");
    }

    if (
      !verifyPaymentSignature(
        body.razorpay_order_id,
        body.razorpay_payment_id,
        body.razorpay_signature,
      )
    ) {
      throw new ApiError(400, "Payment signature verification failed");
    }

    const result = await fulfillOrder(
      body.razorpay_order_id,
      body.razorpay_payment_id,
      body.razorpay_signature,
    );

    const [user, subscription] = await Promise.all([
      prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } }),
      prisma.subscription.findUnique({ where: { userId: req.user!.id } }),
    ]);

    res.json({
      alreadyFulfilled: result.alreadyFulfilled,
      user: serializeUser(user),
      subscription,
    });
  }),
);

type RazorpayWebhookPayload = {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        status?: string;
        amount?: number;
        currency?: string;
      };
    };
  };
};

/**
 * Razorpay webhook. Mounted in app.ts before express.json() because the
 * signature is computed over the raw request body.
 */
export async function razorpayWebhook(req: Request, res: Response) {
  try {
    const signature = req.headers["x-razorpay-signature"];
    const rawBody = req.body;

    if (!env.RAZORPAY_WEBHOOK_SECRET) {
      res.status(503).json({ message: "Razorpay webhooks are not configured" });
      return;
    }

    if (
      typeof signature !== "string" ||
      !Buffer.isBuffer(rawBody) ||
      !verifyWebhookSignature(rawBody, signature)
    ) {
      res.status(400).json({ message: "Invalid webhook signature" });
      return;
    }

    const payload = JSON.parse(rawBody.toString("utf8")) as RazorpayWebhookPayload;
    const entity = payload.payload?.payment?.entity;

    if (payload.event === "payment.captured" && entity?.order_id && entity.id) {
      try {
        await fulfillOrder(entity.order_id, entity.id);
      } catch (error) {
        // Unknown orders should not make Razorpay retry forever.
        console.warn("Webhook could not fulfil order", entity.order_id, error);
      }
    } else if (payload.event === "payment.failed" && entity?.order_id) {
      await prisma.payment.updateMany({
        where: { razorpayOrderId: entity.order_id, status: "CREATED" },
        data: { status: "FAILED" },
      });
    }

    res.json({ received: true });
  } catch (error) {
    console.error("Razorpay webhook error", error);
    res.status(500).json({ message: "Webhook processing failed" });
  }
}

export default router;
