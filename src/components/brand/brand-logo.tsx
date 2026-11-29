import { APP_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import Link from "next/link";

const SIZES = {
  sm: { mark: 32, text: "text-[0.95rem]", gap: "gap-2" },
  md: { mark: 40, text: "text-xl", gap: "gap-2.5" },
  lg: { mark: 56, text: "text-3xl sm:text-4xl", gap: "gap-3.5" },
} as const;

export function BrandMark({
  size = 40,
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
      {/* Angular arena shield */}
      <path
        d="M8 10 L40 10 L44 24 L40 38 L8 38 L4 24 Z"
        fill="var(--ink)"
        className="dark:fill-[color:var(--card)]"
      />
      <path
        d="M12 14 L36 14 L39 24 L36 34 L12 34 L9 24 Z"
        stroke="var(--accent)"
        strokeWidth="2"
        fill="none"
      />
      {/* Lightning / lumen slash */}
      <path
        d="M26 15 L18 26 H24 L22 33 L32 21 H25 L26 15 Z"
        fill="var(--accent)"
      />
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
  inverted = false,
}: {
  href?: string | null;
  size?: keyof typeof SIZES;
  markOnly?: boolean;
  showWordmark?: boolean;
  animate?: boolean;
  className?: string;
  inverted?: boolean;
}) {
  const s = SIZES[size];
  const content = (
    <span className={cn("inline-flex items-center", s.gap, className)}>
      <BrandMark size={s.mark} animate={animate} />
      {!markOnly && showWordmark ? (
        <span
          className={cn(
            "font-display font-bold uppercase tracking-[-0.04em]",
            s.text,
            inverted ? "text-[color:var(--panel-ink-fg)]" : "text-[color:var(--foreground)]",
          )}
        >
          {APP_NAME}
        </span>
      ) : null}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="focus-ring rounded-lg">
      {content}
    </Link>
  );
}
