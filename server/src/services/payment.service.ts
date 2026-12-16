import type { BillingCycle } from "@prisma/client";
import { PLANS, planIdFromEnum } from "../config/plans";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/errors";
import { addMonths } from "../lib/dates";

export type FulfillResult = {
  alreadyFulfilled: boolean;
  userId: string;
};

/**
 * Marks a Razorpay order as paid and upgrades the user's plan.
 * Safe to call twice (checkout verification and webhook may both fire).
 */
export async function fulfillOrder(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature?: string,
): Promise<FulfillResult> {
  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId },
  });

  if (!payment) {
    throw new ApiError(404, "Unknown payment order");
  }

  if (payment.status === "PAID") {
    return { alreadyFulfilled: true, userId: payment.userId };
  }

  const planId = planIdFromEnum(payment.plan);
  const plan = PLANS[planId];
  const now = new Date();
  const months = payment.billingCycle === "YEARLY" ? 12 : 1;
  const currentPeriodEnd = addMonths(now, months);

  let fulfilled = false;

  await prisma.$transaction(async (tx) => {
    // Claim the order inside the transaction so concurrent webhooks cannot
    // upgrade the same payment twice.
    const claimed = await tx.payment.updateMany({
      where: { razorpayOrderId, status: { not: "PAID" } },
      data: {
        status: "PAID",
        razorpayPaymentId,
        razorpaySignature: signature ?? null,
      },
    });

    if (claimed.count === 0) return;
    fulfilled = true;

    await tx.subscription.upsert({
      where: { userId: payment.userId },
      create: {
        userId: payment.userId,
        plan: payment.plan,
        billingCycle: payment.billingCycle,
        status: "ACTIVE",
        razorpayOrderId,
        razorpayPaymentId,
        currentPeriodEnd,
      },
      update: {
        plan: payment.plan,
        billingCycle: payment.billingCycle,
        status: "ACTIVE",
        razorpayOrderId,
        razorpayPaymentId,
        currentPeriodEnd,
      },
    });

    await tx.user.update({
      where: { id: payment.userId },
      data: {
        plan: payment.plan,
        aiCredits: plan.aiCredits,
        aiCreditsResetAt: plan.aiCredits === -1 ? null : addMonths(now, 1),
      },
    });
  });

  return { alreadyFulfilled: !fulfilled, userId: payment.userId };
}

export function planEnumFor(planId: string): "PRO" | "PREMIUM" {
  return planId.toUpperCase() as "PRO" | "PREMIUM";
}

export function billingCycleEnumFor(cycle: string): BillingCycle {
  return cycle.toUpperCase() as BillingCycle;
}
