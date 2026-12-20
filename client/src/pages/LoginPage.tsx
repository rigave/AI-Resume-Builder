import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail } from "lucide-react";
import AuthCard, { AuthInput } from "../components/AuthCard";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    setError("");
    setPending(true);
    try {
      await login(email, password);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 403) {
        const details = requestError.details as
          | { code?: string; email?: string }
          | undefined;

        if (details?.code === "EMAIL_NOT_VERIFIED") {
          navigate(
            `/verify-email?email=${encodeURIComponent(details.email ?? email)}`,
            { replace: true },
          );
          return;
        }
      }

      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not log in. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setError("");
    await loginWithGoogle(credential);
    navigate("/dashboard", { replace: true });
  };

  return (
    <AuthCard title="Login" subtitle="Please login to continue">
      <form className="mt-[18px]" onSubmit={handleSubmit}>
        <div className="space-y-[16px]">
          <AuthInput
            icon={Mail}
            name="email"
            type="email"
            placeholder="Email id"
            autoComplete="email"
          />
          <AuthInput
            icon={Lock}
            name="password"
            type="password"
            placeholder="Password"
            autoComplete="current-password"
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

        <div className="mt-2 leading-[18px]">
          <Link
            to="/forgot-password"
            className="text-[12.5px] font-medium text-[#7209b7] transition hover:text-brand-700"
          >
            Forget password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-[6px] inline-flex h-[44px] w-full items-center justify-center rounded-full bg-brand text-[13.5px] font-medium text-white transition hover:bg-brand-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Logging in..." : "Login"}
        </button>

        <GoogleAuthButton
          onCredential={handleGoogleCredential}
          onError={setError}
        />

        <p className="mt-[8px] text-center text-[12.5px] leading-[18px] text-[#555b57]">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-medium text-[#7209b7] transition hover:text-brand-700"
          >
            click here
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
