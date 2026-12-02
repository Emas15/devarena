/** Display labels + badge colors for Tech News outlets (not the DB source key). */

export type TechNewsOutletMeta = {
  slug: string;
  label: string;
  /** Tailwind classes for SourceBadge */
  badgeClass: string;
  /** Gradient tint for card placeholder */
  thumbTint: string;
};

export const TECH_NEWS_OUTLETS: Record<string, TechNewsOutletMeta> = {
  techcrunch: {
    slug: "techcrunch",
    label: "TechCrunch",
    badgeClass:
      "bg-emerald-600/20 text-emerald-950 dark:bg-emerald-500/15 dark:text-emerald-300",
    thumbTint: "from-emerald-500/35 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  "the-verge": {
    slug: "the-verge",
    label: "The Verge",
    badgeClass:
      "bg-rose-600/20 text-rose-950 dark:bg-rose-500/15 dark:text-rose-300",
    thumbTint: "from-rose-500/35 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  "ars-technica": {
    slug: "ars-technica",
    label: "Ars Technica",
    badgeClass:
      "bg-orange-600/20 text-orange-950 dark:bg-orange-500/15 dark:text-orange-300",
    thumbTint: "from-orange-500/35 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  wired: {
    slug: "wired",
    label: "WIRED",
    badgeClass:
      "bg-zinc-800/20 text-zinc-950 dark:bg-zinc-400/20 dark:text-zinc-100",
    thumbTint: "from-zinc-500/35 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  engadget: {
    slug: "engadget",
    label: "Engadget",
    badgeClass:
      "bg-lime-600/20 text-lime-950 dark:bg-lime-500/15 dark:text-lime-300",
    thumbTint: "from-lime-500/35 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  nvidia: {
    slug: "nvidia",
    label: "NVIDIA",
    badgeClass:
      "bg-green-600/25 text-green-950 dark:bg-green-500/20 dark:text-green-300",
    thumbTint: "from-green-500/40 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  aws: {
    slug: "aws",
    label: "AWS",
    badgeClass:
      "bg-amber-600/25 text-amber-950 dark:bg-amber-500/20 dark:text-amber-300",
    thumbTint: "from-amber-500/40 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  cerebras: {
    slug: "cerebras",
    label: "Cerebras",
    badgeClass:
      "bg-violet-600/25 text-violet-950 dark:bg-violet-500/20 dark:text-violet-300",
    thumbTint: "from-violet-500/40 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  "hacker-news": {
    slug: "hacker-news",
    label: "Hacker News",
    badgeClass:
      "bg-amber-600/20 text-amber-950 dark:bg-amber-500/10 dark:text-amber-300",
    thumbTint: "from-amber-500/30 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
  tech_news: {
    slug: "tech_news",
    label: "Tech News",
    badgeClass:
      "bg-cyan-600/15 text-cyan-950 dark:bg-cyan-500/10 dark:text-cyan-300",
    thumbTint: "from-cyan-500/30 via-[color:var(--muted)] to-[color:var(--muted)]",
  },
};

export function outletSlugFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Prefer a known outlet tag on the item; else author/source heuristics. */
export function resolveTechNewsOutlet(item: {
  source: string;
  tags?: string[] | null;
  author_name?: string | null;
  original_url?: string | null;
}): TechNewsOutletMeta {
  if (item.source === "hackernews") {
    return TECH_NEWS_OUTLETS["hacker-news"]!;
  }
  if (item.source !== "tech_news") {
    return (
      TECH_NEWS_OUTLETS[item.source] ?? {
        slug: item.source,
        label: item.source,
        badgeClass: TECH_NEWS_OUTLETS.tech_news!.badgeClass,
        thumbTint: TECH_NEWS_OUTLETS.tech_news!.thumbTint,
      }
    );
  }
  for (const tag of item.tags ?? []) {
    if (tag === "news") continue;
    const meta = TECH_NEWS_OUTLETS[tag];
    if (meta) return meta;
  }

  const authorSlug = item.author_name
    ? outletSlugFromName(item.author_name)
    : "";
  if (authorSlug && TECH_NEWS_OUTLETS[authorSlug]) {
    return TECH_NEWS_OUTLETS[authorSlug]!;
  }
  for (const meta of Object.values(TECH_NEWS_OUTLETS)) {
    if (
      authorSlug &&
      (authorSlug === meta.slug ||
        authorSlug.includes(meta.slug) ||
        meta.slug.includes(authorSlug))
    ) {
      return meta;
    }
  }

  const host = (() => {
    try {
      return item.original_url ? new URL(item.original_url).hostname : "";
    } catch {
      return "";
    }
  })().toLowerCase();
  if (host.includes("techcrunch")) return TECH_NEWS_OUTLETS.techcrunch!;
  if (host.includes("theverge") || host.includes("verge.com"))
    return TECH_NEWS_OUTLETS["the-verge"]!;
  if (host.includes("arstechnica")) return TECH_NEWS_OUTLETS["ars-technica"]!;
  if (host.includes("wired.com")) return TECH_NEWS_OUTLETS.wired!;
  if (host.includes("engadget")) return TECH_NEWS_OUTLETS.engadget!;
  if (host.includes("nvidia")) return TECH_NEWS_OUTLETS.nvidia!;
  if (host.includes("amazon.com") || host.includes("aws.amazon"))
    return TECH_NEWS_OUTLETS.aws!;
  if (host.includes("cerebras")) return TECH_NEWS_OUTLETS.cerebras!;

  return TECH_NEWS_OUTLETS.tech_news!;
}
