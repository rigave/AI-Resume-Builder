import { Check, MessageSquareText } from "lucide-react";
import SectionBadge from "./SectionBadge";

type Testimonial = {
  name: string;
  handle: string;
  avatar: string;
  quote: string;
  verified?: boolean;
};

const rowOne: Testimonial[] = [
  {
    name: "Avery Johnson",
    handle: "@averywrites",
    avatar: "/assets/avatar-1.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Jordan Lee",
    handle: "@jordantalks",
    avatar: "/assets/avatar-2.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Avery Johnson",
    handle: "@averywrites",
    avatar: "/assets/avatar-3.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Briar Martin",
    handle: "@briarwrites",
    avatar: "/assets/avatar-4.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
];

const rowTwo: Testimonial[] = [
  {
    name: "Jordan Lee",
    handle: "@jordantalks",
    avatar: "/assets/avatar-5.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Avery Johnson",
    handle: "@averywrites",
    avatar: "/assets/avatar-6.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Briar Martin",
    handle: "@neilstellar",
    avatar: "/assets/avatar-7.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
  {
    name: "Mia Thompson",
    handle: "@miatwrites",
    avatar: "/assets/avatar-8.jpg",
    quote: "Radiant made undercutting all of our competitors an absolute breeze.",
    verified: true,
  },
];

function VerifiedMark() {
  return (
    <span
      aria-label="Verified user"
      className="inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center rounded-full bg-brand text-white"
    >
      <Check className="h-[9px] w-[9px]" strokeWidth={3.5} />
    </span>
  );
}

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <article className="h-[132px] w-[260px] shrink-0 rounded-[10px] border border-[#eceeec] bg-white p-5 shadow-card">
      <div className="flex items-center gap-[11px]">
        <img
          src={testimonial.avatar}
          alt=""
          width={29}
          height={29}
          className="h-[29px] w-[29px] rounded-full object-cover"
        />
        <div className="min-w-0">
          <div className="flex items-center gap-[5px]">
            <h3 className="truncate text-[15px] font-semibold leading-[1.25] tracking-[-0.02em] text-[#1a1720]">
              {testimonial.name}
            </h3>
            {testimonial.verified && <VerifiedMark />}
          </div>
          <p className="mt-[1px] text-[11.5px] leading-[1.3] text-[#8a8e8b]">
            {testimonial.handle}
          </p>
        </div>
      </div>
      <p className="mt-[14px] text-[13px] leading-[1.5] tracking-[-0.012em] text-[#4f5551]">
        {testimonial.quote}
      </p>
    </article>
  );
}

function TestimonialRow({
  testimonials,
  reverse = false,
}: {
  testimonials: Testimonial[];
  reverse?: boolean;
}) {
  const group = (hidden: boolean) => (
    <div
      className="flex shrink-0 gap-6 pr-6"
      aria-hidden={hidden ? "true" : undefined}
    >
      {testimonials.map((testimonial, index) => (
        <TestimonialCard key={`${testimonial.handle}-${index}`} testimonial={testimonial} />
      ))}
    </div>
  );

  return (
    <div className="marquee-mask w-full overflow-hidden">
      <div
        className={`marquee-track flex w-max ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        }`}
      >
        {group(false)}
        {group(true)}
      </div>
    </div>
  );
}

export default function Testimonials() {
  return (
    <section id="testimonials" className="overflow-hidden bg-white pb-[88px] pt-[76px]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center px-6 text-center">
        <SectionBadge icon={MessageSquareText}>Testimonials</SectionBadge>
        <h2 className="mt-[18px] text-[34px] font-semibold leading-[1.12] tracking-[-0.038em] text-[#17141c] sm:text-[40px]">
          Don&apos;t just take our words
        </h2>
        <p className="mt-[9px] max-w-[630px] text-[15.5px] leading-[1.65] tracking-[-0.011em] text-[#625c69] sm:text-[16px]">
          Hear what our users say about us. We&apos;re always looking for ways to
          improve. If you have a positive experience with us, leave a review.
        </p>
      </div>

      <div className="mx-auto mt-[66px] flex w-full max-w-[930px] flex-col gap-[64px]">
        <TestimonialRow testimonials={rowOne} />
        <TestimonialRow testimonials={rowTwo} reverse />
      </div>
    </section>
  );
}
