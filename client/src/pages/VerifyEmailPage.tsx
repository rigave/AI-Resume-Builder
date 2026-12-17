import { useEffect, useState, type FormEvent } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { KeyRound, Mail } from "lucide-react";
import AuthCard, { AuthInput } from "../components/AuthCard";
import { useAuth } from "../lib/auth";

type VerifyLocationState = {
  justSent?: boolean;
  emailSent?: boolean;
  devCode?: string;
} | null;

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, verifyEmail, resendVerification } = useAuth();

  const locationState = (location.state ?? null) as VerifyLocationState;
  const emailFromQuery = (searchParams.get("email") ?? "").trim();

  const [notice, setNotice] = useState(() => {
    if (locationState?.justSent) {
      return locationState.emailSent === false || locationState.devCode
        ? "Email delivery is not configured in development. Use the code shown below."
        : "We sent a 6-digit code to your email. Enter it below to finish signing up.";
    }
    return "Enter the 6-digit code we emailed you. It expires in 15 minutes.";
  });
  const [devCode, setDevCode] = useState(locationState?.devCode ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const code = String(data.get("code") ?? "").trim();

    setError("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setPending(true);
    try {
      await verifyEmail(email, code);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not verify your email. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  const handleResend = async () => {
    const form = document.getElementById("verify-email-form") as HTMLFormElement | null;
    const email = String(new FormData(form ?? undefined).get("email") ?? "").trim();

    setError("");
    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setResending(true);
    try {
      const result = await resendVerification(email);
      setNotice(result.message);
      if (result.devCode) {
        setDevCode(result.devCode);
        setNotice("Development mode: use the new code shown below.");
      }
      setCooldown(60);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not resend the code. Please try again.",
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard title="Verify email" subtitle="Confirm your email address to continue">
      <form id="verify-email-form" className="mt-[18px]" onSubmit={handleSubmit}>
        <div className="space-y-[16px]">
          <AuthInput
            icon={Mail}
            name="email"
            type="email"
            placeholder="Email id"
            autoComplete="email"
            defaultValue={emailFromQuery}
          />
          <AuthInput
            icon={KeyRound}
            name="code"
            type="text"
            placeholder="6-digit code"
            autoComplete="one-time-code"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={6}
            autoFocus
          />
        </div>

        {devCode && (
          <p className="mt-3 rounded-[8px] bg-[#f4ecfb] px-3 py-2 text-center text-[12px] leading-[17px] text-[#7209b7]">
            Development code: <strong>{devCode}</strong>
          </p>
        )}

        {notice && (
          <p
            role="status"
            className="mt-3 rounded-[8px] bg-[#f4f4f5] px-3 py-2 text-[12px] leading-[17px] text-[#52525b]"
          >
            {notice}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-[8px] bg-[#fef2f2] px-3 py-2 text-[12px] leading-[17px] text-[#b91c1c]"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="mt-[14px] inline-flex h-[44px] w-full items-center justify-center rounded-full bg-brand text-[13.5px] font-medium text-white transition hover:bg-brand-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Verifying..." : "Verify email"}
        </button>

        <button
          type="button"
          onClick={() => void handleResend()}
          disabled={resending || cooldown > 0}
          className="mt-[10px] inline-flex h-[38px] w-full items-center justify-center rounded-full border border-[#dadada] bg-white text-[12.5px] font-medium text-[#27272a] transition hover:border-[#c5c5c5] hover:bg-[#fafafa] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {resending
            ? "Sending..."
            : cooldown > 0
              ? `Resend code in ${cooldown}s`
              : "Resend code"}
        </button>

        <p className="mt-[8px] text-center text-[12.5px] leading-[18px] text-[#555b57]">
          Already verified?{" "}
          <Link
            to="/login"
            className="font-medium text-[#7209b7] transition hover:text-brand-700"
          >
            Log in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
