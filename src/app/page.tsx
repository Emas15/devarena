import { WashiBackdrop } from "@/components/atmosphere/washi-backdrop";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <WashiBackdrop />
      {/* Full-bleed ink hero plane */}
      <div className="absolute inset-0 -z-10 ink-panel">
        <div className="animate-hero-drift absolute -right-[20%] top-[-10%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_35%,transparent),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(-18deg,transparent,transparent_40px,#fff_40px,#fff_41px)]" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <BrandLogo href="/" size="md" animate inverted />
        <Link href="/login">
          <Button
            variant="outline"
            className="rounded-md border-[color:var(--panel-ink-fg)]/25 bg-transparent text-[color:var(--panel-ink-fg)] hover:bg-[color:var(--accent)] hover:text-[color:var(--accent-foreground)] hover:border-transparent"
          >
            Sign in
          </Button>
        </Link>
      </header>

      <section className="relative z-10 mx-auto flex min-h-[72vh] max-w-6xl flex-col justify-center px-5 pb-12 pt-6 sm:min-h-[calc(100vh-5rem)] sm:justify-end sm:px-8 sm:pb-24 sm:pt-10">
        <div className="animate-fade-up max-w-4xl">
          <BrandLogo href={null} size="md" animate inverted className="mb-6 sm:mb-10 sm:hidden" />
          <BrandLogo href={null} size="lg" animate inverted className="mb-10 hidden sm:flex" />
          <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-[color:var(--accent)] sm:mb-4 sm:text-xs">
            Knowledge · Signal · Career
          </p>
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.92] tracking-[-0.05em] text-[color:var(--panel-ink-fg)] sm:text-7xl md:text-8xl">
            Enter the
            <br />
            <span className="text-[color:var(--accent)]">arena</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm text-[color:var(--panel-ink-fg)]/75 sm:mt-6 sm:text-lg">
            {APP_TAGLINE}. Articles, discussions, videos, and roadmaps ranked
            for the path you choose — not a generic firehose.
          </p>
          <div className="mt-8 flex w-full flex-col gap-3 sm:mt-10 sm:w-auto sm:flex-row sm:flex-wrap">
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                className="w-full rounded-md signal-gradient-bg border-0 px-8 text-base font-bold uppercase tracking-wide shadow-lift transition-transform hover:-translate-y-1 sm:w-auto"
              >
                Start free
                <ArrowUpRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="w-full rounded-md border-[color:var(--panel-ink-fg)]/30 bg-transparent text-[color:var(--panel-ink-fg)] hover:bg-[color:var(--panel-ink-fg)]/10 sm:w-auto"
              >
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Below fold — one job sections on light canvas */}
      <section className="relative z-10 bg-[color:var(--background)]">
        <div className="mx-auto grid max-w-6xl gap-0 border-t border-[color:var(--border)] md:grid-cols-3">
          {[
            {
              k: "01",
              title: "Matched feeds",
              body: "DEV, HN, Medium, Reddit, YouTube — filtered to your interests.",
            },
            {
              k: "02",
              title: "Live sync",
              body: "Refresh pulls fresh signal. Empty beats filler.",
            },
            {
              k: "03",
              title: "Career tracks",
              body: "Stage-based roadmaps with real resources and progress.",
            },
          ].map((item) => (
            <div
              key={item.k}
              className="border-b border-[color:var(--border)] p-8 md:border-b-0 md:border-r md:last:border-r-0"
            >
              <p className="font-mono text-xs text-[color:var(--accent-2)]">{item.k}</p>
              <h2 className="mt-3 font-display text-2xl font-bold uppercase tracking-tight">
                {item.title}
              </h2>
              <p className="mt-3 text-sm text-[color:var(--muted-foreground)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 border-t border-[color:var(--border)] bg-[color:var(--background)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-16 sm:flex-row sm:items-center sm:px-8">
          <div>
            <h2 className="font-display text-3xl font-bold uppercase tracking-tight sm:text-4xl">
              Your lane.
              <br />
              Your signal.
            </h2>
            <p className="mt-3 max-w-md text-[color:var(--muted-foreground)]">
              Pick interests once. {APP_NAME} keeps every surface aligned.
            </p>
          </div>
          <Link href="/login">
            <Button
              size="lg"
              className="rounded-md signal-gradient-bg border-0 font-bold uppercase tracking-wide shadow-lift"
            >
              Join {APP_NAME}
              <ArrowUpRight className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
