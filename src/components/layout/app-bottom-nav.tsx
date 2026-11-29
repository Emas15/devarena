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
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setMoreOpen(false)}
        />
      ) : null}

      {moreOpen ? (
        <div className="fixed inset-x-0 bottom-[4.75rem] z-50 mx-auto w-[min(28rem,calc(100%-1.5rem))] rounded-2xl border border-[color:var(--border)] bg-[color:var(--card)] p-3 shadow-xl animate-fade-up">
          <div className="mb-2 flex items-center justify-between px-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{userName || "Learner"}</p>
              <p className="text-xs text-[color:var(--muted-foreground)]">More</p>
            </div>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <button
                type="button"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[color:var(--muted)]"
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
                    "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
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
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[color:var(--border)] bg-[color:var(--background)]/95 backdrop-blur-md"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto flex h-[4.25rem] max-w-3xl items-stretch justify-between gap-0.5 px-1 sm:px-3">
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
                  "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors sm:text-[11px]",
                  active
                    ? "text-[color:var(--accent)]"
                    : "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                    active ? "bg-[color:var(--accent-soft)]" : "",
                  )}
                >
                  {Icon ? <Icon className="h-[1.15rem] w-[1.15rem]" strokeWidth={active ? 2.25 : 1.85} /> : null}
                </span>
                <span className="max-w-full truncate">{item.label.split(" & ")[0]}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            className={cn(
              "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-medium transition-colors sm:text-[11px]",
              moreOpen || moreActive
                ? "text-[color:var(--accent)]"
                : "text-[color:var(--muted-foreground)] hover:text-[color:var(--foreground)]",
            )}
          >
            <span
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                moreOpen || moreActive ? "bg-[color:var(--accent-soft)]" : "",
              )}
            >
              <MoreHorizontal className="h-[1.15rem] w-[1.15rem]" strokeWidth={moreOpen || moreActive ? 2.25 : 1.85} />
            </span>
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
