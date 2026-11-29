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
    "inline-flex min-h-9 items-center rounded-md border-2 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide transition-all duration-200 focus-ring",
    active
      ? "border-[color:var(--ink)] bg-[color:var(--accent)] text-[color:var(--accent-foreground)] shadow-soft"
      : "border-[color:var(--border)] bg-[color:var(--card)] text-[color:var(--foreground)] hover:border-[color:var(--ink)] hover:text-[color:var(--foreground)]",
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
