import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Logo from "./Logo";
import BillingModal from "./BillingModal";
import { useAuth } from "../lib/auth";
import { displayName } from "../lib/resumeStore";

export default function AppHeader() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [billingOpen, setBillingOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#ededed] bg-white">
        <div className="mx-auto flex h-[65px] w-full max-w-[1108px] items-center justify-between px-4 sm:px-6">
          <Logo to="/dashboard" wordClassName="text-[40px]" />

          <div className="flex items-center gap-1">
            {user && user.plan !== "premium" && (
              <button
                type="button"
                onClick={() => setBillingOpen(true)}
                aria-label="Upgrade plan"
                className="inline-flex h-8 items-center gap-[5px] rounded-full border border-[#e9d5ff] bg-[#faf5ff] px-2.5 text-[11.5px] font-medium text-[#5b0794] transition hover:bg-[#f3e8ff] sm:px-3"
              >
                <Sparkles className="h-[13px] w-[13px]" strokeWidth={1.9} />
                <span className="hidden sm:inline">Upgrade</span>
              </button>
            )}

            {user && (
              <span className="hidden text-[12px] font-medium text-[#3f3f46] sm:block">
                Hi, {displayName(user.name)}
              </span>
            )}

            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="inline-flex h-8 min-w-[92px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#dadada] bg-white px-5 text-[13.5px] font-medium text-[#27272a] transition hover:border-[#c5c5c5] hover:bg-[#fafafa] active:translate-y-px"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <BillingModal open={billingOpen} onClose={() => setBillingOpen(false)} />
    </>
  );
}
