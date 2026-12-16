import { WashiBackdrop } from "@/components/atmosphere/washi-backdrop";
import { BrandLogo } from "@/components/brand/brand-logo";
import { LoginForm } from "@/components/auth/login-form";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to DevArena — your personal technology knowledge hub for personalized developer feeds, career advice, and roadmaps.",
  alternates: { canonical: "/login" },
  robots: { index: true, follow: true },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="relative flex min-h-screen">
      <WashiBackdrop />
      <div className="relative z-10 hidden w-[42%] flex-col justify-between ink-panel p-10 lg:flex">
        <BrandLogo href="/" size="md" inverted animate />
        <div>
          <h1 className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[color:var(--panel-ink-fg)]">
            Back in
            <br />
            <span className="text-[color:var(--accent)]">the arena</span>
          </h1>
          <p className="mt-5 max-w-sm text-[color:var(--panel-ink-fg)]/65">
            Your personalized engineering signal is waiting.
          </p>
        </div>
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[color:var(--accent)]">
          DevArena · Lumen
        </p>
      </div>

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:py-12">
        <div className="w-full max-w-md animate-arena-in rounded-[1.25rem] border border-[color:var(--border)] bg-[color:var(--card)]/95 p-5 shadow-lift backdrop-blur-md sm:p-8">
          <div className="mb-6 lg:hidden">
            <BrandLogo href="/" size="md" animate />
          </div>
          <h2 className="font-display text-3xl font-bold uppercase tracking-tight">
            Sign in
          </h2>
          <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
            Email/password now — Google when OAuth is enabled.
          </p>
          {params.error ? (
            <p className="mt-4 border-2 border-[color:var(--danger)]/40 bg-red-500/10 px-3 py-2 text-sm text-[color:var(--danger)]">
              {params.error === "config"
                ? "Supabase is not configured. Add credentials to .env.local."
                : "Authentication failed. Please try again."}
            </p>
          ) : null}
          <div className="mt-8">
            <LoginForm nextPath={params.next || "/home"} />
          </div>
        </div>
      </div>
    </div>
  );
}