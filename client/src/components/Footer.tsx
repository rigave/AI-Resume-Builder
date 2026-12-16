import { Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import Logo from "./Logo";

const productLinks = ["Home", "Support", "Pricing", "Affiliate"];
const resourceLinks = ["Company", "Blogs", "Community", "Careers", "About"];
const legalLinks = ["Privacy", "Terms"];

const socialLinks = [
  { label: "Twitter", icon: Twitter },
  { label: "Instagram", icon: Instagram },
  { label: "LinkedIn", icon: Linkedin },
  { label: "YouTube", icon: Youtube },
];

export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden bg-gradient-to-b from-[#fbf7ff] via-[#f5edff] to-[#ede0ff]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-10 h-[350px] w-[500px] rounded-full bg-white/45 blur-[70px]"
      />
      <div className="relative mx-auto w-full max-w-[1136px] px-6 pb-8 pt-[66px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1.4fr)] xl:gap-x-8">
          <div className="col-span-2 sm:col-span-1">
            <Logo />
          </div>

          <div>
            <h2 className="text-[12.5px] font-semibold text-[#36313c]">Product</h2>
            <ul className="mt-[18px] space-y-[14px]">
              {productLinks.map((link) => (
                <li key={link}>
                  <a href={link === "Home" ? "/" : "#"} className="footer-link">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[12.5px] font-semibold text-[#36313c]">Resources</h2>
            <ul className="mt-[18px] space-y-[14px]">
              {resourceLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="footer-link inline-flex items-center gap-2">
                    {link}
                    {link === "Careers" && (
                      <span className="inline-flex h-[19px] items-center rounded-[4px] bg-[#f72585] px-[7px] text-[10px] font-semibold leading-none text-white">
                        We&apos;re hiring!
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[12.5px] font-semibold text-[#36313c]">Legal</h2>
            <ul className="mt-[18px] space-y-[14px]">
              {legalLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="footer-link">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <p className="max-w-[250px] text-[12.5px] leading-[1.55] tracking-[-0.005em] text-[#5d5864]">
              Making every customer feel valued— no matter the size of your audience.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-1.5">
              {socialLinks.map(({ label, icon: Icon }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2d3f0] bg-white/35 text-[#6b6474] transition hover:border-brand-300 hover:bg-white/70 hover:text-brand-700"
                >
                  <Icon className="h-[14px] w-[14px]" strokeWidth={1.8} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[62px] flex flex-col gap-3 border-t border-[#e4d6f0]/80 pt-6 text-[11.5px] text-[#77717e] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 MG World. All rights reserved.</p>
          <p>Built for people who are ready for their next opportunity.</p>
        </div>
      </div>
    </footer>
  );
}
