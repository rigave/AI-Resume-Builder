const logoClass = "flex items-center text-[#7b8186]";

function FramerMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[17px] w-[17px]">
      <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" fill="currentColor" />
    </svg>
  );
}

function MicrosoftMark() {
  return (
    <svg viewBox="0 0 22 22" aria-hidden="true" className="h-[18px] w-[18px]">
      <rect x="0" y="0" width="10" height="10" fill="currentColor" />
      <rect x="12" y="0" width="10" height="10" fill="currentColor" />
      <rect x="0" y="12" width="10" height="10" fill="currentColor" />
      <rect x="12" y="12" width="10" height="10" fill="currentColor" />
    </svg>
  );
}

function HuaweiMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[23px] w-[23px]">
      <g fill="currentColor">
        <path d="M11.1 2.7c.2-.9 1.6-.9 1.8 0l.6 5.1a.4.4 0 0 1-.5.4 7 7 0 0 0-2 0 .4.4 0 0 1-.5-.4l.6-5.1Z" />
        <path d="M11.1 21.3c.2.9 1.6.9 1.8 0l.6-5.1a.4.4 0 0 0-.5-.4 7 7 0 0 1-2 0 .4.4 0 0 0-.5.4l.6 5.1Z" />
        <path d="M2.7 11.1c-.9.2-.9 1.6 0 1.8l5.1.6a.4.4 0 0 0 .4-.5 7 7 0 0 1 0-2 .4.4 0 0 0-.4-.5l-5.1.6Z" />
        <path d="M21.3 11.1c.9.2.9 1.6 0 1.8l-5.1.6a.4.4 0 0 1-.4-.5 7 7 0 0 0 0-2 .4.4 0 0 1 .4-.5l5.1.6Z" />
        <path d="M5.4 4.9c-.6-.8.5-1.9 1.3-1.3l4 3.2a.4.4 0 0 1-.1.6 7 7 0 0 0-1.5 1.4.4.4 0 0 1-.6 0L5.4 4.9Z" />
        <path d="M18.6 19.1c.6.8-.5 1.9-1.3 1.3l-4-3.2a.4.4 0 0 1 .1-.6 7 7 0 0 0 1.5-1.4.4.4 0 0 1 .6 0l3.1 3.9Z" />
        <path d="M4.9 18.6c-.8.6-1.9-.5-1.3-1.3l3.2-4a.4.4 0 0 1 .6.1 7 7 0 0 0 1.4 1.5.4.4 0 0 1 0 .6l-3.9 3.1Z" />
        <path d="M19.1 5.4c.8-.6 1.9.5 1.3 1.3l-3.2 4a.4.4 0 0 1-.6-.1 7 7 0 0 0-1.4-1.5.4.4 0 0 1 0-.6l3.9-3.1Z" />
      </g>
    </svg>
  );
}

function WalmartSpark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ml-1 h-[17px] w-[17px]">
      <g
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.1"
        fill="none"
      >
        <path d="M12 2.5v5M12 16.5v5M2.5 12h5M16.5 12h5M5.3 5.3l3.5 3.5M15.2 15.2l3.5 3.5M18.7 5.3l-3.5 3.5M8.8 15.2l-3.5 3.5" />
      </g>
    </svg>
  );
}

export default function BrandLogos() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-7 text-[#7b8186] sm:gap-x-[49px]">
      <span
        className={`${logoClass} font-script text-[22px] font-semibold italic tracking-[-0.02em]`}
      >
        Instagram
      </span>

      <span className={`${logoClass} gap-[7px]`}>
        <FramerMark />
        <span className="text-[18px] font-semibold tracking-[-0.035em]">Framer</span>
      </span>

      <span className={`${logoClass} gap-[7px]`}>
        <MicrosoftMark />
        <span className="text-[18px] font-medium tracking-[-0.035em]">Microsoft</span>
      </span>

      <span className={`${logoClass} gap-[5px]`}>
        <HuaweiMark />
        <span className="text-[17px] font-semibold tracking-[0.055em]">HUAWEI</span>
      </span>

      <span className={`${logoClass} gap-[2px]`}>
        <span className="text-[19px] font-semibold tracking-[-0.035em]">Walmart</span>
        <WalmartSpark />
      </span>
    </div>
  );
}
