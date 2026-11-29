"use client";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  Bookmark,
  BookOpen,
  Home,
  Map,
  MessageSquare,
  MoreHorizontal,
  PenSquare,
  Settings,
  Trophy,
  User,
  Users,
  Video,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const ICONS = {
  Home,
  BookOpen,
  MessageSquare,
  Video,
  Map,
  Users,
  Bookmark,
  PenSquare,
  Trophy,
  User,
  Settings,
} as const;

const PRIMARY_HREFS = [
  "/home",
  "/articles",
  "/reddit",
  "/youtube",
  "/roadmaps",
  "/bookmarks",
] as const;

export function AppBottomNav({ userName }: { userName?: string | null }) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  const primary = NAV_ITEMS.filter((item) =>
    (PRIMARY_HREFS as readonly string[]).includes(item.href),
  );
  const secondary = NAV_ITEMS.filter(
    (item) => !(PRIMARY_HREFS as readonly string[]).includes(item.href),
  );
  const moreActive = secondary.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  return (
    <>
      {moreOpen ? (
        <button
          type="button"
          aria-label="Close more menu"
          className="fixed inset-0 z-40 bg-[color:var(--ink)]/35 backdrop-blur-[2px]"
          onClick={() => setMoreOpen(false)}
        />
      ) : null}

      {moreOpen ? (
        <div className="fixed inset-x-0 bottom-[5.5rem] z-50 mx-auto w-[min(28rem,calc(100%-1.5rem))] rounded-[1.35rem] glass-panel p-3 shadow-lift animate-arena-in">
          <div className="mb-2 flex items-center justify-between px-2">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold">
                {userName || "Learner"}
              </p>
              <p className="text-xs text-[color:var(--muted-foreground)]">More</p>
            </div>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl hover:bg-[color:var(--muted)]"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {secondary.map((item) => {
              const Icon = ICONS[item.icon as keyof typeof ICONS];
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch
                  className={cn(
                    "flex min-h-11 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-[color:var(--accent-soft)] text-[color:var(--accent)]"
                      : "text-[color:var(--muted-foreground)] hover:bg-[color:var(--muted)] hover:text-[color:var(--foreground)]",
                  )}
                >
                  {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <nav
        className="fixed inset-x-0 bottom-0 z-50 px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2"
      >
        <div className="mx-auto flex h-[4.35rem] max-w-3xl items-stretch justify-between gap-0.5 rounded-[1.5rem] border border-[color:var(--border)] glass-panel px-1.5 shadow-lift sm:px-2">
          {primary.map((item) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                className={cn(
                  "relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[10px] font-medium transition-all sm:text-[11px]",
                  active
                    ? "text-[color:var(--accent)]"
                    : "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200",
                    active
                      ? "scale-105 bg-[color:var(--accent-soft)] shadow-soft"
                      : "scale-100",
                  )}
                >
                  {Icon ? (
                    <Icon
                      className="h-[1.15rem] w-[1.15rem]"
                      strokeWidth={active ? 2.35 : 1.85}
                    />
                  ) : null}
                </span>
                <span className="max-w-full truncate">
                  {item.label.split(" & ")[0]}
                </span>
                {active ? (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full signal-gradient-bg" />
                ) : null}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={cn(
              "relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[10px] font-medium transition-all sm:text-[11px]",
              moreOpen || moreActive
                ? "text-[color:var(--accent)]"
                : "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl transition-transform duration-200",
                moreOpen || moreActive
                  ? "scale-105 bg-[color:var(--accent-soft)]"
                  : "",
              )}
            >
              <MoreHorizontal
                className="h-[1.15rem] w-[1.15rem]"
                strokeWidth={moreOpen || moreActive ? 2.35 : 1.85}
              />
            </span>
            <span>More</span>
            {moreOpen || moreActive ? (
              <span className="absolute bottom-1 h-1 w-1 rounded-full signal-gradient-bg" />
            ) : null}
          </button>
        </div>
      </nav>
    </>
  );
}
