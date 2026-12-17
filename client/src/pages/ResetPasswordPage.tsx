import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock } from "lucide-react";
import AuthCard, { AuthInput } from "../components/AuthCard";
import { useAuth } from "../lib/auth";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { resetPassword } = useAuth();
  const token = (searchParams.get("token") ?? "").trim();

  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setPending(true);
    try {
      await resetPassword(token, password);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not reset your password. Please request a new link.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard title="Reset password" subtitle="Choose a new password for your account">
      {!token ? (
        <div className="mt-[18px]">
          <p
            role="alert"
            className="rounded-[8px] bg-[#fef2f2] px-3 py-2 text-[12px] leading-[17px] text-[#b91c1c]"
          >
            This reset link is missing its token. Please request a new link.
          </p>
          <Link
            to="/forgot-password"
            className="mt-[14px] inline-flex h-[44px] w-full items-center justify-center rounded-full bg-brand text-[13.5px] font-medium text-white transition hover:bg-brand-700"
          >
            Request a new link
          </Link>
          <p className="mt-[8px] text-center text-[12.5px] leading-[18px] text-[#555b57]">
            <Link
              to="/login"
              className="font-medium text-[#7209b7] transition hover:text-brand-700"
            >
              Back to login
            </Link>
          </p>
        </div>
      ) : (
        <form className="mt-[18px]" onSubmit={handleSubmit}>
          <div className="space-y-[16px]">
            <AuthInput
              icon={Lock}
              name="password"
              type="password"
              placeholder="New password"
              autoComplete="new-password"
              autoFocus
            />
            <AuthInput
              icon={Lock}
              name="confirm"
              type="password"
              placeholder="Confirm password"
              autoComplete="new-password"
            />
          </div>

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
            {pending ? "Updating..." : "Reset password"}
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
      )}
    </AuthCard>
  );
}
