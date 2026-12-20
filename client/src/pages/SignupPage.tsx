import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { Lock, Mail, User } from "lucide-react";
import AuthCard, { AuthInput } from "../components/AuthCard";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { useAuth } from "../lib/auth";

export default function SignupPage() {
  const navigate = useNavigate();
  const { user, signup, loginWithGoogle } = useAuth();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const password = String(data.get("password") ?? "");

    setError("");

    if (name.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setPending(true);
    try {
      const result = await signup(name, email, password);
      navigate(`/verify-email?email=${encodeURIComponent(result.email)}`, {
        replace: true,
        state: {
          justSent: true,
          emailSent: result.emailSent,
          devCode: result.devCode,
        },
      });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create your account. Please try again.",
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
    <AuthCard title="Sign up" subtitle="Please register to continue">
      <form className="mt-[18px]" onSubmit={handleSubmit}>
        <div className="space-y-[16px]">
          <AuthInput icon={User} name="name" placeholder="Name" autoComplete="name" />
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
          className="mt-[6px] inline-flex h-[44px] w-full items-center justify-center rounded-full bg-brand text-[13.5px] font-medium text-white transition hover:bg-brand-700 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-70"
        >
          {pending ? "Creating account..." : "Sign up"}
        </button>

        <GoogleAuthButton
          onCredential={handleGoogleCredential}
          onError={setError}
        />

        <p className="mt-[8px] text-center text-[12.5px] leading-[18px] text-[#555b57]">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-[#7209b7] transition hover:text-brand-700"
          >
            click here
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
