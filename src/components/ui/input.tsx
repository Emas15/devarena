import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      "flex h-10 w-full rounded-[var(--radius-control)] border border-[color:var(--border)] bg-[color:var(--glass)] px-3 py-2 text-sm shadow-soft backdrop-blur-sm placeholder:text-[color:var(--muted-foreground)] transition-shadow focus-ring focus:shadow-lift",
      className,
    )}
    {...props}
  />
));
Input.displayName = "Input";
