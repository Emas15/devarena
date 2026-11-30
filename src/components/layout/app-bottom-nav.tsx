"use client";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  Bookmark,
  BookOpen,
  Flame,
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
import { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const ICONS = {
  Home,
  BookOpen,
  MessageSquare,
  Video,
  Map,
  Flame,
  Users,
  Bookmark,
  PenSquare,
  Trophy,
  User,
  Settings,
} as const;

/** Keep dock to 5 + More so phone labels stay readable. */
const PRIMARY_HREFS = [
  "/home",
  "/articles",
  "/reddit",
  "/youtube",
  "/roadmaps",
] as const;

function NavPendingPulse() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span
      aria-hidden
      className="absolute inset-0 rounded-xl bg-[color:var(--accent)]/25 animate-pulse"
    />
  );
}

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
  // While the sheet is open, only "More" should look selected — not Paths + More.

  return (
    <>
      {moreOpen ? (
        <button
          type="button"
          aria-label="Close more menu"
          className="fixed inset-0 z-40 bg-[color:var(--ink)]/45 backdrop-blur-[2px]"
          onClick={() => setMoreOpen(false)}
        />
      ) : null}

      {moreOpen ? (
        <div
          id="app-more-sheet"
          className="fixed inset-x-0 bottom-[5.75rem] z-50 mx-auto w-[min(28rem,calc(100%-1.25rem))] overflow-hidden rounded-[1.25rem] ink-panel shadow-lift animate-arena-in"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold uppercase tracking-tight text-[color:var(--panel-ink-fg)]">
                {userName || "Learner"}
              </p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--accent)]">
                More
              </p>
            </div>
            <div className="flex items-center gap-1">
              <ThemeToggle ink />
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[color:var(--panel-ink-fg)] hover:bg-white/12 hover:text-[color:var(--accent)]"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
              >
                <X className="h-4 w-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-1 p-2">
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
                    "relative flex min-h-11 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "bg-[color:var(--accent)] text-[color:var(--accent-foreground)]"
                      : "text-[color:var(--panel-ink-fg)]/80 hover:bg-white/10",
                  )}
                >
                  <NavPendingPulse />
                  {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ) : null}

      <nav className="fixed inset-x-0 bottom-0 z-50 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 sm:px-3">
        <div className="mx-auto flex h-[4.25rem] max-w-lg items-stretch gap-0.5 rounded-[1.25rem] ink-panel px-1.5 shadow-lift sm:h-[4.5rem] sm:max-w-3xl sm:px-2">
          {primary.map((item) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            const routeActive =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            const active = routeActive && !moreOpen;
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch
                aria-current={routeActive ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[10px] font-bold uppercase tracking-wide transition-all sm:px-1 sm:text-[11px]",
                  active
                    ? "text-[color:var(--accent)]"
                    : "text-[color:var(--panel-ink-fg)]/55 hover:text-[color:var(--panel-ink-fg)]",
                )}
              >
                <NavPendingPulse />
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200 sm:h-9 sm:w-9",
                    active
                      ? "scale-105 bg-[color:var(--accent)] shadow-soft"
                      : "",
                  )}
                >
                  {Icon ? (
                    <Icon
                      className={cn(
                        "h-[1.05rem] w-[1.05rem] sm:h-[1.1rem] sm:w-[1.1rem]",
                        active
                          ? "text-[color:var(--accent-foreground)]"
                          : "text-[color:var(--panel-ink-fg)]/70",
                      )}
                      strokeWidth={active ? 2.4 : 1.9}
                    />
                  ) : null}
                </span>
                <span
                  className={cn(
                    "max-w-full truncate px-0.5 text-center leading-tight",
                    active
                      ? "text-[color:var(--panel-ink-fg)]"
                      : "",
                  )}
                >
                  {"shortLabel" in item ? item.shortLabel : item.label}
                </span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-controls="app-more-sheet"
            className={cn(
              "flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-0.5 text-[10px] font-bold uppercase tracking-wide transition-all sm:px-1 sm:text-[11px]",
              moreOpen || moreActive
                ? "text-[color:var(--accent)]"
                : "text-[color:var(--panel-ink-fg)]/55 hover:text-[color:var(--panel-ink-fg)]",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl transition-all sm:h-9 sm:w-9",
                moreOpen || moreActive ? "bg-[color:var(--accent)]" : "",
              )}
            >
              <MoreHorizontal
                className={cn(
                  "h-[1.05rem] w-[1.05rem] sm:h-[1.1rem] sm:w-[1.1rem]",
                  moreOpen || moreActive
                    ? "text-[color:var(--accent-foreground)]"
                    : "text-[color:var(--panel-ink-fg)]/70",
                )}
                strokeWidth={moreOpen || moreActive ? 2.4 : 1.9}
              />
            </span>
            <span
              className={cn(
                "leading-tight",
                moreOpen || moreActive
                  ? "text-[color:var(--panel-ink-fg)]"
                  : "",
              )}
            >
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  );
}
