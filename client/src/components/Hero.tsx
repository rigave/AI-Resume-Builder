import { Link } from "react-router-dom";
import { ArrowRight, MonitorPlay, Star } from "lucide-react";
import BrandLogos from "./BrandLogos";

const reviewerAvatars = [
  { src: "/assets/avatar-1.jpg", alt: "Resume user" },
  { src: "/assets/avatar-2.jpg", alt: "Resume user" },
  { src: "/assets/avatar-3.jpg", alt: "Resume user" },
  { src: "/assets/avatar-4.jpg", alt: "Resume user" },
];

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-[#fcfbfe]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-[45px] h-[720px] w-[1220px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(114,9,183,0.07)_0%,rgba(236,212,255,0.32)_42%,rgba(251,252,250,0)_72%)]" />
        <div className="absolute left-1/2 top-[220px] h-[330px] w-[840px] -translate-x-1/2 rounded-full bg-[#f5e8ff]/55 blur-[70px]" />
        <div className="absolute left-1/2 top-[350px] h-[260px] w-[560px] -translate-x-1/2 rounded-full bg-white/60 blur-[45px]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center px-6 pb-[56px] pt-[72px] sm:pt-[76px]">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <div className="flex items-center">
            {reviewerAvatars.map((avatar, index) => (
              <img
                key={avatar.src}
                src={avatar.src}
                alt={avatar.alt}
                width={26}
                height={26}
                className={`h-[26px] w-[26px] rounded-full border-2 border-[#fcfbfe] object-cover ${
                  index > 0 ? "-ml-[7px]" : ""
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-[7px]">
            <div className="flex items-center gap-[2px] text-brand" aria-label="5 out of 5 stars">
              {Array.from({ length: 5 }).map((_, index) => (
                <Star
                  key={index}
                  className="h-[12px] w-[12px]"
                  fill="currentColor"
                  strokeWidth={0}
                />
              ))}
            </div>
            <span className="text-[12.5px] font-medium text-[#4a4550]">
              Used by 10,000+ users
            </span>
          </div>
        </div>

        <h1 className="mt-[25px] max-w-[900px] text-center text-[44px] font-bold leading-[1.045] tracking-[-0.057em] text-[#100d14] sm:text-[54px] lg:text-[62px]">
          Land your dream job with
          <span className="block">
            <span className="text-brand">AI-powered</span> resumes.
          </span>
        </h1>

        <p className="mt-[20px] max-w-[420px] text-center text-[16.5px] font-normal leading-[1.58] tracking-[-0.012em] text-[#4c4753]">
          Create, edit and download professional resumes with AI-powered assistance.
        </p>

        <div className="mt-[15px] flex flex-col items-center gap-4 sm:flex-row">
          <Link
            to="/signup"
            className="group inline-flex h-[48px] items-center justify-center gap-1.5 rounded-full border border-[#b5179e] bg-brand px-[27px] text-[14.5px] font-medium text-white shadow-button transition hover:bg-brand-700 active:translate-y-px"
          >
            Get started
            <ArrowRight className="h-[16px] w-[16px] transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a
            href="#features"
            className="inline-flex h-[48px] items-center justify-center gap-2 rounded-full border border-[#ddd7e3] bg-white/60 px-[23px] text-[14.5px] font-medium text-[#26222b] transition hover:border-[#c9c3cf] hover:bg-white"
          >
            <MonitorPlay className="h-[17px] w-[17px]" strokeWidth={1.8} />
            Try demo
          </a>
        </div>

        <div className="mt-[68px] flex w-full flex-col items-center">
          <p className="text-center text-[12.5px] font-medium text-[#6b6572]">
            Trusting by leading brands, including
          </p>
          <div className="mt-[30px] w-full">
            <BrandLogos />
          </div>
        </div>
      </div>
    </section>
  );
}
