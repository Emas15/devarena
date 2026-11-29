import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SIZES = {
  sm: { mark: 28, text: "text-base", gap: "gap-2" },
  md: { mark: 36, text: "text-lg", gap: "gap-2.5" },
  lg: { mark: 48, text: "text-2xl sm:text-3xl", gap: "gap-3" },
} as const;

export function BrandMark({
  size = 36,
  className,
  animate = false,
}: {
  size?: number;
  className?: string;
  animate?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(animate && "animate-logo-spin-in", className)}
      aria-hidden
    >
      <defs>
        <linearGradient id="da-signal" x1="6" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--accent)" />
          <stop offset="1" stopColor="var(--accent-2)" />
        </linearGradient>
      </defs>
      {/* Outer arena ellipse */}
      <ellipse
        cx="24"
        cy="24"
        rx="18"
        ry="14"
        stroke="url(#da-signal)"
        strokeWidth="2.25"
        opacity="0.95"
      />
      {/* Inner arena track */}
      <ellipse
        cx="24"
        cy="24"
        rx="11"
        ry="8"
        stroke="url(#da-signal)"
        strokeWidth="1.5"
        opacity="0.55"
      />
      {/* Signal spark / notch */}
      <path
        d="M24 10.5 L26.2 16.8 L33 17.4 L27.8 21.6 L29.4 28.2 L24 24.8 L18.6 28.2 L20.2 21.6 L15 17.4 L21.8 16.8 Z"
        fill="url(#da-signal)"
      />
      <circle cx="24" cy="24" r="2.2" fill="var(--accent-foreground)" opacity="0.95" />
    </svg>
  );
}

export function BrandLogo({
  href = "/home",
  size = "md",
  markOnly = false,
  showWordmark = true,
  animate = false,
  className,
}: {
  href?: string | null;
  size?: keyof typeof SIZES;
  markOnly?: boolean;
  showWordmark?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const s = SIZES[size];
  const content = (
    <span className={cn("inline-flex items-center", s.gap, className)}>
      <span className="relative inline-flex shrink-0 items-center justify-center rounded-[0.9rem] signal-gradient-bg p-[2px] shadow-soft">
        <span className="flex items-center justify-center rounded-[0.8rem] bg-[color:var(--background)]/90 p-1">
          <BrandMark size={s.mark - 8} animate={animate} />
        </span>
      </span>
      {!markOnly && showWordmark ? (
        <span
          className={cn(
            "font-display font-bold tracking-tight text-[color:var(--foreground)]",
            s.text,
          )}
        >
          {APP_NAME}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus-ring rounded-xl">
      {content}
    </Link>
  );
}
