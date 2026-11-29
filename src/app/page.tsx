import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import { ArrowRight, BookOpen, Map, Sparkles, Video } from "lucide-react";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Full-bleed atmospheric plane */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="animate-hero-drift absolute -left-1/4 top-[-20%] h-[70vh] w-[70vw] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_28%,transparent),transparent_70%)] blur-2xl" />
        <div className="animate-hero-drift absolute -right-1/4 top-[10%] h-[55vh] w-[55vw] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent-2)_22%,transparent),transparent_70%)] blur-2xl [animation-delay:-6s]" />
        <div className="absolute inset-0 opacity-[0.28] [background-image:radial-gradient(circle_at_1px_1px,color-mix(in_srgb,var(--foreground)_12%,transparent)_1px,transparent_0)] [background-size:28px_28px] dark:opacity-20" />
      </div>

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-6 sm:py-7">
        <BrandLogo href="/" size="md" animate />
        <Link href="/login">
          <Button variant="outline" className="rounded-full px-5">
            Sign in
          </Button>
        </Link>
      </header>

      {/* First viewport: brand + one headline + one line + CTAs + visual anchor */}
      <section className="relative z-10 mx-auto flex min-h-[calc(100vh-5.5rem)] max-w-6xl flex-col justify-center px-5 pb-16 pt-6 sm:px-6 md:pt-4">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="animate-fade-up">
            <BrandLogo href={null} size="lg" animate className="mb-8" />
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl md:leading-[1.02]">
              Your signal in the{" "}
              <span className="signal-gradient-text">dev arena</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-[color:var(--muted-foreground)] sm:text-lg">
              {APP_TAGLINE}. Articles, discussions, videos, and roadmaps ranked
              to the interests you choose.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login">
                <Button
                  size="lg"
                  className="rounded-full signal-gradient-bg border-0 shadow-lift transition-transform hover:-translate-y-0.5"
                >
                  Enter {APP_NAME}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="rounded-full">
                  Sign in
                </Button>
              </Link>
            </div>
          </div>

          {/* Edge-to-edge-feeling product silhouette (not inset card farm) */}
          <div className="relative animate-arena-in [animation-delay:120ms]">
            <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_center,color-mix(in_srgb,var(--accent)_18%,transparent),transparent_70%)] blur-xl animate-signal-pulse" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-[color:var(--border)] glass-panel p-4 sm:p-5">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[color:var(--accent)]" />
                <span className="h-2 w-2 rounded-full bg-[color:var(--accent-2)]" />
                <span className="h-2 w-2 rounded-full bg-[color:var(--ember)]" />
                <span className="ml-2 text-xs font-medium text-[color:var(--muted-foreground)]">
                  Live interest feed
                </span>
              </div>
              <div className="space-y-3">
                {[
                  { tag: "YouTube", title: "System design for high-scale APIs", tone: "from-rose-500/20" },
                  { tag: "Articles", title: "Building resilient data pipelines", tone: "from-sky-500/20" },
                  { tag: "Reddit", title: "r/devops · CI secrets that scale", tone: "from-orange-500/20" },
                ].map((row, i) => (
                  <div
                    key={row.title}
                    className={`rounded-2xl border border-[color:var(--border)] bg-gradient-to-r ${row.tone} to-transparent p-3.5 animate-fade-up`}
                    style={{ animationDelay: `${0.18 + i * 0.1}s` }}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[color:var(--accent)]">
                      {row.tag}
                    </p>
                    <p className="mt-1 font-display text-sm font-semibold tracking-tight sm:text-base">
                      {row.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Below fold — one job per section */}
      <section className="relative z-10 border-t border-[color:var(--border)] bg-[color:var(--background)]/40">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-[color:var(--accent)]">
            Sources
          </p>
          <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-tight sm:text-4xl">
            One arena for every signal you follow
          </h2>
          <p className="mt-4 max-w-xl text-[color:var(--muted-foreground)]">
            DEV, Hashnode, HN, Medium, Reddit, and YouTube — matched to your
            interests, not a generic firehose.
          </p>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: "Articles that fit",
                body: "Ranked reading from the engineering web.",
              },
              {
                icon: Video,
                title: "Videos that teach",
                body: "Interest-mapped YouTube without rabbit holes.",
              },
              {
                icon: Map,
                title: "Roadmaps that guide",
                body: "Stage-by-stage paths with real resources.",
              },
            ].map((item) => (
              <div key={item.title} className="group">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl signal-gradient-bg text-white shadow-soft transition-transform group-hover:-translate-y-0.5">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="font-display text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative z-10 border-t border-[color:var(--border)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 py-20 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--accent-soft)] px-3 py-1 text-xs font-medium text-[color:var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Personalization
            </div>
            <h2 className="font-display text-3xl font-bold tracking-tight">
              Built around your interests
            </h2>
            <p className="mt-3 max-w-lg text-[color:var(--muted-foreground)]">
              Pick topics once. Feeds, chips, and sync stay aligned — empty
              noise never fills the gaps.
            </p>
          </div>
          <Link href="/login">
            <Button size="lg" className="rounded-full signal-gradient-bg border-0 shadow-lift">
              Start free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
