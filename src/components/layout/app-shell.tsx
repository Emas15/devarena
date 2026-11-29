"use client";

import { AppBottomNav } from "@/components/layout/app-bottom-nav";
import { GlobalSearch } from "@/components/layout/global-search";
import { APP_NAME } from "@/lib/constants";
import Link from "next/link";
import { ReactNode } from "react";

export function AppShell({
  children,
  userName,
  demoMode = false,
}: {
  children: ReactNode;
  userName?: string | null;
  demoMode?: boolean;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {demoMode ? (
        <div className="bg-[color:var(--accent)] px-4 py-2 text-center text-sm font-medium text-[color:var(--accent-foreground)]">
          Preview mode — no Supabase. Click Refresh feed to pull live content.
        </div>
      ) : null}

      <header className="sticky top-0 z-30 border-b border-[color:var(--border)] bg-[color:var(--background)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:h-16 sm:px-6">
          <Link
            href="/home"
            className="flex shrink-0 items-center gap-2 font-semibold tracking-tight"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[color:var(--accent)] text-sm text-[color:var(--accent-foreground)]">
              DA
            </span>
            <span className="hidden sm:inline">{APP_NAME}</span>
          </Link>
          <div className="min-w-0 flex-1">
            <GlobalSearch />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-5 pb-28 sm:px-6 sm:py-7 sm:pb-32">
        {children}
      </main>

      <AppBottomNav userName={userName} />
    </div>
  );
}
