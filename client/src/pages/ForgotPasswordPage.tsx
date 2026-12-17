import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { Mail } from "lucide-react";
import AuthCard, { AuthInput } from "../components/AuthCard";
import { useAuth } from "../lib/auth";

export default function ForgotPasswordPage() {
  const { user, forgotPassword } = useAuth();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();

    setError("");
    setMessage("");

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    setPending(true);
    try {
      const result = await forgotPassword(email);
      setMessage(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not send the reset email. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard
      title="Forgot password"
      subtitle="Enter your email and we'll send a reset link"
    >
      <form className="mt-[18px]" onSubmit={handleSubmit}>
        <div className="space-y-[16px]">
          <AuthInput
            icon={Mail}
            name="email"
            type="email"
            placeholder="Email id"
            autoComplete="email"
            autoFocus
          />
        </div>

        {message && (
          <p
            role="status"
            className="mt-3 rounded-[8px] bg-[#f0fdf4] px-3 py-2 text-[12px] leading-[17px] text-[#166534]"
          >
            {message} Check your inbox and spam folder. The link expires in 30
            minutes.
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
          {pending ? "Sending..." : "Send reset link"}
        </button>

        <p className="mt-[8px] text-center text-[12.5px] leading-[18px] text-[#555b57]">
          Remembered it?{" "}
          <Link
            to="/login"
            className="font-medium text-[#7209b7] transition hover:text-brand-700"
          >
            Back to login
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
