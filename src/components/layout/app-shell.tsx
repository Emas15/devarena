"use client";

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
      {demoMode ? (
        <div className="signal-gradient-bg px-4 py-2 text-center text-sm font-medium text-white">
          Preview mode — no Supabase. Click Refresh feed to pull live content.
        </div>
      ) : null}

      <header className="sticky top-0 z-30 border-b border-[color:var(--border)] glass-panel">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-3 sm:h-16 sm:gap-4 sm:px-6">
          <BrandLogo href="/home" size="sm" className="shrink-0" />
          <div className="min-w-0 flex-1">
            <GlobalSearch />
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3 py-5 pb-32 sm:px-6 sm:py-8 sm:pb-36">
        {children}
      </main>

      <AppBottomNav userName={userName} />
    </div>
  );
}
