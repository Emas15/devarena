import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary:
    "signal-gradient-bg font-bold uppercase tracking-wide shadow-soft hover:shadow-lift hover:-translate-y-0.5 active:translate-y-0",
  secondary:
    "bg-[color:var(--muted)] text-[color:var(--foreground)] font-semibold hover:bg-[color:var(--border)]",
  ghost:
    "bg-transparent hover:bg-[color:var(--muted)] text-[color:var(--foreground)]",
  outline:
    "border-2 border-[color:var(--ink)] bg-transparent font-semibold hover:bg-[color:var(--accent)] hover:border-[color:var(--accent)] hover:text-[color:var(--accent-foreground)]",
  danger: "bg-[color:var(--danger)] text-white hover:opacity-90 font-semibold",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-xs rounded-[var(--radius-control)]",
  md: "h-10 px-4 text-sm rounded-[var(--radius-control)]",
  lg: "h-12 px-6 text-sm rounded-md",
  icon: "h-10 w-10 rounded-[var(--radius-control)]",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 transition-all duration-200 focus-ring disabled:opacity-50 disabled:pointer-events-none disabled:translate-y-0",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
