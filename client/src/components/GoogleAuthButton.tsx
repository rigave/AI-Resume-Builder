import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";

type GoogleAuthButtonProps = {
  onCredential: (credential: string) => Promise<void>;
  onError: (message: string) => void;
};

/**
 * Renders the official Google Identity Services button when
 * VITE_GOOGLE_CLIENT_ID is configured. Otherwise it renders nothing so email
 * and password sign-in keep working before OAuth is set up.
 */
export default function GoogleAuthButton({
  onCredential,
  onError,
}: GoogleAuthButtonProps) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const [pending, setPending] = useState(false);

  if (!clientId) return null;

  const handleSuccess = async (credential: string | undefined) => {
    if (!credential) {
      onError("Google did not return a sign-in credential. Please try again.");
      return;
    }

    setPending(true);
    try {
      await onCredential(credential);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Could not sign in with Google. Please try again.",
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mt-[16px]">
      <div className="mb-[12px] flex items-center gap-[10px]">
        <span className="h-px flex-1 bg-[#e9ebe8]" />
        <span className="text-[11.5px] font-medium uppercase tracking-[0.08em] text-[#8a8f8b]">
          or
        </span>
        <span className="h-px flex-1 bg-[#e9ebe8]" />
      </div>

      <div
        className={`flex justify-center overflow-hidden rounded-full ${
          pending ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <GoogleLogin
          onSuccess={(response) => void handleSuccess(response.credential)}
          onError={() =>
            onError("Google sign-in was cancelled or could not be completed.")
          }
          theme="outline"
          size="large"
          shape="pill"
          text="continue_with"
          logo_alignment="left"
          width={254}
        />
      </div>
    </div>
  );
}
