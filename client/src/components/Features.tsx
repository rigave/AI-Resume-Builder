import type { LucideIcon } from "lucide-react";
import { Download, SquarePen, Tag, Zap } from "lucide-react";
import SectionBadge from "./SectionBadge";

type Feature = {
  title: string;
  description: string;
  icon: LucideIcon;
  iconClassName: string;
  highlighted?: boolean;
};

const features: Feature[] = [
  {
    title: "Real-Time Analytics",
    description:
      "Get instant insights into your finances with live dashboards.",
    icon: Tag,
    iconClassName: "text-[#7209b7]",
    highlighted: true,
  },
  {
    title: "Bank-Grade Security",
    description:
      "End-to-end encryption, 2FA, compliance with GDPR standards.",
    icon: SquarePen,
    iconClassName: "text-[#3a0ca3]",
  },
  {
    title: "Customizable Reports",
    description:
      "Export professional, audit-ready financial reports for tax or internal review.",
    icon: Download,
    iconClassName: "text-[#f72585]",
  },
];

function FeatureBlock({ feature }: { feature: Feature }) {
  const Icon = feature.icon;
  const content = (
    <div className="flex gap-3">
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-[20px] w-[20px] shrink-0 ${feature.iconClassName}`}
        strokeWidth={1.9}
      />
      <div>
        <h3 className="text-[16.5px] font-semibold leading-[1.35] tracking-[-0.02em] text-[#1a1720]">
          {feature.title}
        </h3>
        <p className="mt-[8px] text-[14.5px] leading-[1.45] tracking-[-0.012em] text-[#5b5663]">
          {feature.description}
        </p>
      </div>
    </div>
  );

  if (feature.highlighted) {
    return (
      <div className="rounded-[14px] border border-[#e9d5ff] bg-[#faf5ff] p-[18px] shadow-[0_1px_2px_rgba(114,9,183,0.03)]">
        {content}
      </div>
    );
  }

  return <div className="px-[18px]">{content}</div>;
}

export default function Features() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-white pb-[88px] pt-[94px] sm:pt-[108px]"
    >
      <div className="mx-auto w-full max-w-[1120px] px-6">
        <div className="flex flex-col items-center text-center">
          <SectionBadge icon={Zap}>Simple Process</SectionBadge>
          <h2 className="mt-[27px] text-[34px] font-semibold leading-[1.12] tracking-[-0.035em] text-[#17141c] sm:text-[40px]">
            Build your resume
          </h2>
          <p className="mt-[9px] max-w-[610px] text-[15.5px] leading-[1.65] tracking-[-0.011em] text-[#625c69] sm:text-[16px]">
            Our streamlined process helps you create a professional resume in
            minutes with intelligent AI-powered tools and features.
          </p>
        </div>

        <div className="mx-auto mt-[62px] grid max-w-[850px] grid-cols-1 items-start gap-16 lg:grid-cols-[0.86fr_1.2fr] lg:gap-[52px]">
          <div className="relative mx-auto flex h-[340px] w-[280px] items-center justify-center sm:h-[380px] sm:w-[300px] lg:translate-x-[20px]">
            <div
              aria-hidden="true"
              className="absolute left-[-65px] top-[35px] h-[320px] w-[390px] rounded-full bg-[#f2ecff]/70 blur-[65px]"
            />
            <div
              aria-hidden="true"
              className="absolute bottom-[14px] right-[-10px] h-[190px] w-[250px] rounded-full bg-[#ffeaf1]/60 blur-[55px]"
            />

            <div className="relative h-full w-full">
              <img
                src="/assets/feature-man.jpg"
                alt="Professional using an AI resume builder"
                className="absolute left-0 top-0 h-[57.5%] w-[76%] rounded-[20px] border border-white/70 object-cover object-[50%_66%] shadow-[0_10px_26px_rgba(23,26,24,0.08)]"
              />
              <img
                src="/assets/feature-woman.jpg"
                alt="Professional building a resume on a laptop"
                className="absolute left-[34.5%] top-[30.5%] h-[68.8%] w-[63.5%] rounded-[19px] border-[5px] border-white object-cover object-[58%_45%] shadow-[0_16px_34px_rgba(23,26,24,0.12)]"
              />
            </div>
          </div>

          <div className="w-full max-w-[362px] justify-self-center lg:mr-[5px] lg:mt-[24px] lg:justify-self-end">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className={index === 0 ? "" : index === 1 ? "mt-[27px]" : "mt-[34px]"}
              >
                <FeatureBlock feature={feature} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
