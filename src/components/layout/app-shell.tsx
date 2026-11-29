"use client";

import { WashiBackdrop } from "@/components/atmosphere/washi-backdrop";
import { BrandLogo } from "@/components/brand/brand-logo";
import { AppBottomNav } from "@/components/layout/app-bottom-nav";
import { GlobalSearch } from "@/components/layout/global-search";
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
    <div className="relative flex min-h-screen flex-col">
      <WashiBackdrop />

      {demoMode ? (
        <div className="relative z-20 signal-gradient-bg px-4 py-2 text-center text-sm font-bold uppercase tracking-wide text-[color:var(--accent-foreground)]">
          Preview mode — Refresh feed to pull live content
        </div>
      ) : null}

      <header className="sticky top-0 z-30 border-b border-[color:var(--border)] bg-[color:var(--panel-ink)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:h-[4.25rem] sm:gap-5 sm:px-6">
          <BrandLogo href="/home" size="sm" inverted className="shrink-0" />
          <div className="min-w-0 flex-1">
            <GlobalSearch />
          </div>
        </div>
        <div className="h-1 w-full signal-gradient-bg" />
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-6 pb-36 text-[color:var(--foreground)] sm:px-6 sm:py-10 sm:pb-40">
        <div className="rounded-[1.35rem] bg-[color:var(--background)]/88 p-3 shadow-[0_0_0_1px_color-mix(in_srgb,var(--border)_80%,transparent)] backdrop-blur-md sm:p-5">
          {children}
        </div>
      </main>

      <AppBottomNav userName={userName} />
    </div>
  );
}
