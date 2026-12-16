import { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { label: "Home", href: "/#home" },
  { label: "Features", href: "/#features" },
  { label: "Testimonials", href: "/#testimonials" },
  { label: "Contact", href: "/#contact" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative z-40 bg-[#fcfbfe]">
      <div className="mx-auto flex h-[76px] w-full max-w-[1120px] items-center px-6 lg:pl-[22px] lg:pr-[34px]">
        <Logo onClick={() => setMenuOpen(false)} />

        <nav
          aria-label="Main navigation"
          className="hidden flex-1 items-center justify-center gap-[26px] lg:flex"
        >
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-[13px] font-medium text-[#3a3540] transition-colors hover:text-brand-700"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-[10px] sm:flex lg:ml-0">
          <Link
            to="/signup"
            className="inline-flex h-[38px] items-center justify-center rounded-full bg-brand px-[21px] text-[13.5px] font-medium text-white shadow-[0_1px_2px_rgba(114,9,183,0.18)] transition hover:bg-brand-700 active:translate-y-px"
          >
            Get started
          </Link>
          <Link
            to="/login"
            className="inline-flex h-[38px] items-center justify-center rounded-full border border-[#ddd7e3] bg-white/50 px-[19px] text-[13.5px] font-medium text-[#26222b] transition hover:border-[#c4bec9] hover:bg-white"
          >
            Login
          </Link>
        </div>

        <button
          type="button"
          className="ml-auto inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#e5e0ea] text-ink transition hover:bg-white sm:ml-0 lg:hidden"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="absolute inset-x-0 top-[76px] border-y border-[#eae6ee] bg-[#fcfbfe] px-6 py-5 shadow-soft lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-[#eeeaf2] py-3 text-[15px] font-medium text-[#322e38] last:border-0"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-5 flex flex-col gap-3 sm:hidden">
              <Link
                to="/signup"
                className="inline-flex h-[44px] items-center justify-center rounded-full bg-brand text-[14px] font-medium text-white"
              >
                Get started
              </Link>
              <Link
                to="/login"
                className="inline-flex h-[44px] items-center justify-center rounded-full border border-[#ddd7e3] bg-white text-[14px] font-medium text-[#26222b]"
              >
                Login
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
