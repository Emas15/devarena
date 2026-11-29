"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle({
  className,
  ink = false,
}: {
  className?: string;
  /** Use on dark ink panels so the icon stays visible in light mode. */
  ink?: boolean;
}) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const inkStyles = ink
    ? "text-[color:var(--panel-ink-fg)] hover:bg-white/12 hover:text-[color:var(--accent)]"
    : "text-[color:var(--foreground)] hover:bg-[color:var(--muted)]";

  if (!mounted) {
    return (
      <Button
        variant="ghost"
        size="icon"
        aria-label="Toggle theme"
        className={cn(inkStyles, className)}
      >
        <Sun className="h-4 w-4 opacity-70" />
      </Button>
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(inkStyles, "shrink-0", className)}
    >
      {isDark ? <Sun className="h-4 w-4" strokeWidth={2.2} /> : <Moon className="h-4 w-4" strokeWidth={2.2} />}
    </Button>
  );
}
