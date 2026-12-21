export type PlanId = "free" | "pro" | "premium";
export type BillingCycleId = "monthly" | "yearly";

export type PlanConfig = {
  id: PlanId;
  name: string;
  tagline: string;
  price: Record<BillingCycleId, number>; // INR
  aiCredits: number; // -1 means unlimited
  maxResumes: number; // -1 means unlimited
  features: string[];
  highlighted?: boolean;
};

/**
 * The three public plans. Change pricing or limits here and both the API and
 * Razorpay order creation pick them up.
 *
 * Launch pricing is intentionally low. Raise these values later; existing
 * payments and subscriptions keep the amounts they were purchased at.
 */
export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: "free",
    name: "Starter",
    tagline: "Try the essentials, free forever",
    price: { monthly: 0, yearly: 0 },
    aiCredits: 5,
    maxResumes: 1,
    features: [
      "1 resume",
      "5 AI generations (lifetime)",
      "Classic template",
      "Print / PDF download",
    ],
  },
  pro: {
    id: "pro",
    name: "Pro",
    tagline: "For active job seekers",
    price: { monthly: 49, yearly: 499 },
    aiCredits: 100,
    maxResumes: 20,
    features: [
      "20 resumes",
      "100 AI generations / month",
      "All templates and accents",
      "Priority email support",
    ],
    highlighted: true,
  },
  premium: {
    id: "premium",
    name: "Premium",
    tagline: "For power users and coaches",
    price: { monthly: 99, yearly: 999 },
    aiCredits: -1,
    maxResumes: -1,
    features: [
      "Unlimited resumes",
      "Unlimited AI generations",
      "All templates and accents",
      "Priority support",
      "Early access to new features",
    ],
  },
};

export const PAID_PLAN_IDS = ["pro", "premium"] as const;

export const BILLING_CYCLES = ["monthly", "yearly"] as const;

export function planIdFromEnum(plan: string): PlanId {
  return plan.toLowerCase() as PlanId;
}

export function isPaidPlan(planId: PlanId): planId is "pro" | "premium" {
  return planId === "pro" || planId === "premium";
}
