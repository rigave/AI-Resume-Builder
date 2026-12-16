import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function CallToAction() {
  return (
    <section className="bg-white pb-[128px] pt-[8px]">
      <div className="mx-auto w-full max-w-[872px] border-y border-[#eceeec] px-6 py-[52px] sm:px-[67px] sm:pr-[82px]">
        <div className="flex flex-col items-center justify-between gap-7 text-center sm:flex-row sm:text-left">
          <h2 className="max-w-[392px] text-[18px] font-semibold leading-[1.45] tracking-[-0.02em] text-[#221e28]">
            Build a Professional Resume That Helps You Stand Out and Get Hired
          </h2>
          <Link
            to="/signup"
            className="group inline-flex h-[43px] shrink-0 items-center justify-center gap-2 rounded-[7px] bg-[#7209b7] px-[30px] text-[14px] font-medium text-white shadow-[0_1px_2px_rgba(114,9,183,0.14)] transition hover:bg-brand-700 active:translate-y-px"
          >
            Get Started
            <ArrowRight className="h-[15px] w-[15px] transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
