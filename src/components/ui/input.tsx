import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-[var(--radius-control)] border-2 border-[color:var(--border)] bg-[color:var(--card)] px-3 py-2 text-sm transition-colors placeholder:text-[color:var(--muted-foreground)] focus-ring focus:border-[color:var(--ink)]",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
