import { WashiBackdrop } from "@/components/atmosphere/washi-backdrop";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  absoluteUrl,
  getSiteUrl,
} from "@/lib/seo";
import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${getSiteUrl()}/#website`,
      url: getSiteUrl(),
      name: "DevArena",
      alternateName: ["Dev Arena", "DevArena Knowledge Hub"],
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${getSiteUrl()}/#organization` },
      inLanguage: "en",
    },
    {
      "@type": "Organization",
      "@id": `${getSiteUrl()}/#organization`,
      name: "DevArena",
      url: getSiteUrl(),
      logo: absoluteUrl("/icon.svg"),
      description:
        "DevArena helps developers learn with personalized tech feeds, career advice, and roadmaps.",
    },
    {
      "@type": "SoftwareApplication",
      name: "DevArena",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      description: SITE_DESCRIPTION,
      url: getSiteUrl(),
    },
  ],
};

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WashiBackdrop />
      {/* Full-bleed ink hero plane */}
      <div className="absolute inset-0 -z-10 ink-panel">
        <div className="animate-hero-drift absolute -right-[20%] top-[-10%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_35%,transparent),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:repeating-linear-gradient(-18deg,transparent,transparent_40px,#fff_40px,#fff_41px)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,12,10,0.72)_0%,rgba(16,12,10,0.45)_55%,rgba(16,12,10,0.25)_100%)]" />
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
          <BrandLogo href={null} size="md" animate inverted className="mb-6 sm:hidden" />
          <BrandLogo href={null} size="lg" animate inverted className="mb-10 hidden sm:inline-flex" />
          <p className="mb-3 font-mono text-[10px] font-medium uppercase tracking-[0.28em] text-[color:var(--accent)] sm:mb-4 sm:text-xs">
            Knowledge · Signal · Career
          </p>
          <h1 className="font-display text-4xl font-bold uppercase leading-[0.92] tracking-[-0.05em] text-[color:var(--panel-ink-fg)] sm:text-7xl md:text-8xl">
            DevArena
            <br />
            <span className="text-[color:var(--accent)]">knowledge hub</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm text-[color:var(--panel-ink-fg)]/75 sm:mt-6 sm:text-lg">
            {APP_TAGLINE}. Personalized articles, Reddit, YouTube, career advice,
            and tech career roadmaps ranked for the path you choose — not a
            generic firehose.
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
        <div className="mx-auto max-w-6xl border-t border-[color:var(--border)] px-5 py-10 sm:px-8">
          <h2 className="font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
            What is DevArena?
          </h2>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[color:var(--muted-foreground)] sm:text-base">
            DevArena (Dev Arena) is a personal technology knowledge hub for
            software engineers and aspiring developers. Follow your interests —
            frontend, backend, DevOps, data, AI, cybersecurity — and get a
            Skills feed for tooling plus an Advice lane for career paths,
            roadmaps, interviews, and getting started.
          </p>
        </div>
        <div className="mx-auto grid max-w-6xl gap-0 border-t border-[color:var(--border)] md:grid-cols-3">
          {[
            {
              k: "01",
              title: "Matched feeds",
              body: "DEV, HN, Medium, Reddit, YouTube — filtered to your developer interests.",
            },
            {
              k: "02",
              title: "Career advice",
              body: "Tips, roadmaps, and getting-started guidance for beginners and mid-level engineers.",
            },
            {
              k: "03",
              title: "Career tracks",
              body: "Stage-based tech career roadmaps with free and paid resources that move careers.",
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
              Pick interests once. {APP_NAME} keeps every surface aligned —
              articles, discussions, videos, and roadmaps.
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

      <footer className="relative z-10 border-t border-[color:var(--border)] bg-[color:var(--background)]">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-sm text-[color:var(--muted-foreground)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>
            © {new Date().getFullYear()} {APP_NAME} — personal technology
            knowledge hub for developers.
          </p>
          <Link href="/login" className="hover:text-[color:var(--accent)]">
            Sign in
          </Link>
        </div>
      </footer>
    </div>
  );
}
