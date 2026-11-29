import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";
import { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center border-2 border-dashed border-[color:var(--border)] bg-[color:var(--card)] px-6 py-16 text-center",
        className,
      )}
    >
      {Icon ? (
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-md signal-gradient-bg text-[color:var(--accent-foreground)] shadow-soft">
          <Icon className="h-6 w-6" />
        </div>
      ) : null}
      <h3 className="font-display text-lg font-bold uppercase tracking-tight">
        {title}
      </h3>
      {description ? (
        <p className="mt-2 max-w-md text-sm text-[color:var(--muted-foreground)]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
