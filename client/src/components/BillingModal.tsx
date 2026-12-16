import { useEffect, useState } from "react";
import { Check, Loader2, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  apiCreateOrder,
  apiGetPlans,
  apiVerifyPayment,
  type BillingCycle,
  type BillingPlan,
} from "../lib/api";
import { useAuth } from "../lib/auth";

type BillingModalProps = {
  open: boolean;
  onClose: () => void;
};

const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpayScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT}"]`,
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => reject(new Error("Could not load Razorpay Checkout.")),
        { once: true },
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () =>
      reject(new Error("Could not load Razorpay Checkout."));
    document.body.appendChild(script);
  });
}

function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function BillingModal({ open, onClose }: BillingModalProps) {
  const { user, refreshUser } = useAuth();
  const [plans, setPlans] = useState<BillingPlan[]>([]);
  const [cycle, setCycle] = useState<BillingCycle>("monthly");
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [plansError, setPlansError] = useState("");
  const [checkoutPlan, setCheckoutPlan] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;

    setSuccess("");
    setCheckoutError("");
    setPlansError("");

    let active = true;
    setLoadingPlans(true);
    apiGetPlans()
      .then((next) => {
        if (active) setPlans(next);
      })
      .catch((error) => {
        if (active) {
          setPlansError(
            error instanceof Error
              ? error.message
              : "Could not load the plans.",
          );
        }
      })
      .finally(() => {
        if (active) setLoadingPlans(false);
      });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      active = false;
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const startCheckout = async (plan: BillingPlan) => {
    if (!user || plan.id === "free" || plan.id === user.plan) return;

    setCheckoutError("");
    setSuccess("");
    setCheckoutPlan(plan.id);

    try {
      const order = await apiCreateOrder(plan.id, cycle);
      await loadRazorpayScript();

      if (!window.Razorpay) {
        throw new Error("Razorpay Checkout is unavailable right now.");
      }

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "MG World",
        description: `${plan.name} plan · ${cycle === "yearly" ? "yearly" : "monthly"}`,
        order_id: order.orderId,
        prefill: order.prefill,
        theme: { color: "#7209b7" },
        handler: (response) => {
          void (async () => {
            try {
              await apiVerifyPayment(response);
              await refreshUser();
              setSuccess(
                `Payment successful — you are now on the ${plan.name} plan.`,
              );
            } catch (error) {
              setCheckoutError(
                error instanceof Error
                  ? error.message
                  : "We could not verify the payment. Contact support if you were charged.",
              );
            } finally {
              setCheckoutPlan(null);
            }
          })();
        },
        modal: {
          ondismiss: () => setCheckoutPlan(null),
        },
      });

      checkout.on("payment.failed", () => {
        setCheckoutError("The payment failed. Please try again.");
        setCheckoutPlan(null);
      });

      checkout.open();
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Could not start the checkout.",
      );
      setCheckoutPlan(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-4 pt-10 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="billing-title"
        className="relative my-4 w-full max-w-[900px] rounded-[14px] bg-white p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="billing-title"
              className="flex items-center gap-2 text-[20px] font-semibold tracking-[-0.02em] text-[#18181b]"
            >
              <Sparkles className="h-5 w-5 text-[#7209b7]" strokeWidth={1.9} />
              Upgrade your plan
            </h2>
            <p className="mt-1 text-[12.5px] leading-[18px] text-[#71717a]">
              More resumes, more AI generations, and every template.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close plans"
            className="-mr-1 -mt-1 grid h-8 w-8 place-items-center rounded-md text-[#71717a] transition hover:bg-[#f4f4f5] hover:text-[#3f3f46]"
          >
            <X className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[10px] bg-[#fafafa] px-4 py-3">
          <p className="text-[12px] text-[#52525b]">
            You are on the{" "}
            <span className="font-semibold capitalize text-[#18181b]">
              {user?.plan ?? "free"}
            </span>{" "}
            plan
            {user && user.aiCredits >= 0
              ? ` · ${user.aiCredits} AI credits left`
              : " · unlimited AI credits"}
            .
          </p>

          <div className="inline-flex rounded-full border border-[#e4e4e7] bg-white p-[3px]">
            {(["monthly", "yearly"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCycle(option)}
                className={`h-7 rounded-full px-3 text-[11.5px] font-medium capitalize transition ${
                  cycle === option
                    ? "bg-[#7209b7] text-white"
                    : "text-[#52525b] hover:text-[#18181b]"
                }`}
              >
                {option}
                {option === "yearly" && (
                  <span
                    className={`ml-1 text-[10px] ${
                      cycle === option ? "text-white/80" : "text-[#7209b7]"
                    }`}
                  >
                    save
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {(plansError || checkoutError) && (
          <p
            role="alert"
            className="mt-4 rounded-[8px] bg-[#fef2f2] px-3 py-2 text-[12px] leading-[17px] text-[#b91c1c]"
          >
            {plansError || checkoutError}
          </p>
        )}

        {success && (
          <p className="mt-4 rounded-[8px] bg-[#faf5ff] px-3 py-2 text-[12px] leading-[17px] text-[#5b0794]">
            {success}
          </p>
        )}

        {loadingPlans && plans.length === 0 ? (
          <div className="grid place-items-center py-16">
            <Loader2 className="h-6 w-6 animate-spin text-[#7209b7]" />
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = user?.plan === plan.id;
              const isPaid = plan.id !== "free";
              const isBusy = checkoutPlan === plan.id;
              const yearlySaving =
                plan.price.monthly * 12 - plan.price.yearly;

              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-[10px] border p-4 ${
                    plan.highlighted
                      ? "border-[#7209b7] bg-[#fbf7ff] ring-1 ring-[#7209b7]"
                      : "border-[#e4e4e7] bg-white"
                  }`}
                >
                  {plan.highlighted && (
                    <span className="absolute -top-[9px] left-4 rounded-full bg-[#7209b7] px-2 py-[2px] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-white">
                      Most popular
                    </span>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[14px] font-semibold text-[#18181b]">
                      {plan.name}
                    </h3>
                    {isCurrent && (
                      <span className="rounded-full bg-[#f4f4f5] px-2 py-[2px] text-[9.5px] font-medium text-[#52525b]">
                        Current
                      </span>
                    )}
                  </div>
                  <p className="mt-1 min-h-[32px] text-[11.5px] leading-[16px] text-[#71717a]">
                    {plan.tagline}
                  </p>

                  <div className="mt-3 flex items-end gap-1">
                    <span className="text-[26px] font-semibold leading-none tracking-[-0.03em] text-[#18181b]">
                      {plan.price[cycle] === 0
                        ? "Free"
                        : formatPrice(plan.price[cycle])}
                    </span>
                    {plan.price[cycle] > 0 && (
                      <span className="pb-[2px] text-[11px] text-[#71717a]">
                        /{cycle === "yearly" ? "year" : "month"}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 h-[14px] text-[10.5px] text-[#7209b7]">
                    {cycle === "yearly" && yearlySaving > 0
                      ? `Save ${formatPrice(yearlySaving)} per year`
                      : ""}
                  </p>

                  <ul className="mt-3 flex-1 space-y-[7px]">
                    {plan.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-[6px] text-[11.5px] leading-[16px] text-[#3f3f46]"
                      >
                        <Check
                          className="mt-[1px] h-[13px] w-[13px] shrink-0 text-[#7209b7]"
                          strokeWidth={2.2}
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    disabled={!isPaid || isCurrent || isBusy}
                    onClick={() => void startCheckout(plan)}
                    className={`mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-[6px] text-[12px] font-medium transition ${
                      isCurrent
                        ? "cursor-default bg-[#f4f4f5] text-[#71717a]"
                        : !isPaid
                          ? "cursor-default border border-[#e4e4e7] bg-white text-[#71717a]"
                          : plan.highlighted
                            ? "bg-[#7209b7] text-white hover:bg-[#5b0794]"
                            : "bg-[#f3e8ff] text-[#5b0794] hover:bg-[#e9d5ff]"
                    } disabled:cursor-not-allowed disabled:opacity-70`}
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Opening checkout...
                      </>
                    ) : isCurrent ? (
                      "Current plan"
                    ) : !isPaid ? (
                      "Included"
                    ) : (
                      `Choose ${plan.name}`
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-[10.5px] text-[#a1a1aa]">
          <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
          Secure payments by Razorpay. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
