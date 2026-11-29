import { cn } from "@/lib/utils";
import Link from "next/link";

export function TopicChip({
  label,
  href,
  active,
  onClick,
  className,
}: {
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const classes = cn(
    "inline-flex min-h-9 items-center rounded-xl border px-3.5 py-1.5 text-xs font-semibold capitalize tracking-wide transition-all duration-200 focus-ring",
    active
      ? "border-transparent signal-gradient-bg text-white shadow-soft scale-[1.02]"
      : "border-[color:var(--border)] bg-[color:var(--glass)] text-[color:var(--muted-foreground)] hover:border-[color:var(--accent)]/35 hover:text-[color:var(--foreground)] hover:shadow-soft",
    className,
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {label}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {label}
    </button>
  );
}
