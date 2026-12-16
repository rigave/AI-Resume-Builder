import { Link } from "react-router-dom";

type LogoProps = {
  className?: string;
  onClick?: () => void;
  to?: string;
  wordClassName?: string;
};

export default function Logo({
  className = "",
  onClick,
  to = "/",
  wordClassName = "text-[42px]",
}: LogoProps) {
  const height = Number(wordClassName.match(/\[(\d+(?:\.\d+)?)px\]/)?.[1] ?? 42);

  return (
    <Link
      to={to}
      onClick={onClick}
      aria-label="MG World home"
      className={`inline-flex items-center leading-none ${className}`}
    >
      <img
        src="/assets/mg-world-logo.svg"
        alt=""
        style={{ height }}
        className="w-auto shrink-0"
      />
    </Link>
  );
}
