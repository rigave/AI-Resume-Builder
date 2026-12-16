import type { User } from "@prisma/client";
import { PLANS, planIdFromEnum } from "../config/plans";
import { prisma } from "../lib/prisma";
import { ApiError } from "../lib/errors";
import { addMonths } from "../lib/dates";

/**
 * Enforces AI quotas:
 * - unlimited plans (aiCredits = -1) always pass
 * - paid plans reset their monthly quota lazily
 * - the free plan has a one-time lifetime allowance
 */
export async function consumeAiCredit(user: User): Promise<void> {
  const plan = PLANS[planIdFromEnum(user.plan)];
  if (plan.aiCredits === -1) return;

  let credits = user.aiCredits;

  if (user.plan !== "FREE") {
    const resetAt = user.aiCreditsResetAt;
    if (!resetAt || resetAt.getTime() <= Date.now()) {
      credits = plan.aiCredits;
      await prisma.user.update({
        where: { id: user.id },
        data: {
          aiCredits: credits,
          aiCreditsResetAt: addMonths(new Date(), 1),
        },
      });
    }
  }

  if (credits <= 0) {
    throw new ApiError(
      402,
      `You have used all ${plan.aiCredits} AI credits on the ${plan.name} plan. Upgrade to continue.`,
    );
  }

  const claimed = await prisma.user.updateMany({
    where: { id: user.id, aiCredits: { gt: 0 } },
    data: { aiCredits: { decrement: 1 } },
  });

  if (claimed.count === 0) {
    throw new ApiError(
      402,
      "You have used all AI credits on your plan. Upgrade to continue.",
    );
  }
}

/** Refunds a credit when the AI provider fails after the credit was consumed. */
export async function refundAiCredit(userId: string): Promise<void> {
  const user = await prisma.user
    .findUnique({ where: { id: userId } })
    .catch(() => null);
  if (!user) return;

  const plan = PLANS[planIdFromEnum(user.plan)];
  if (plan.aiCredits === -1) return;

  await prisma.user
    .update({ where: { id: userId }, data: { aiCredits: { increment: 1 } } })
    .catch(() => undefined);
}
