import type { InterestSources } from "../catalog.ts";
import {
  clip,
  isLearningRepo,
  looksInflated,
  mostlyLatin,
  popularityScore,
  repoText,
} from "../quality.ts";
import type {
  FetchContext,
  PopularItem,
  PopularKind,
  PopularWindow,
  SourceResult,
} from "../types.ts";
import { HttpError, errorMessage, getJson, serialQueue } from "./http.ts";

interface Repo {
  id: number;
  full_name?: string;
  name?: string;
  html_url?: string;
  description?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  created_at?: string;
  pushed_at?: string;
  archived?: boolean;
  disabled?: boolean;
  fork?: boolean;
  topics?: string[];
  owner?: { login?: string; avatar_url?: string };
}

const DAY_MS = 86_400_000;

/**
 * GitHub has no "trending" API. For the two recent windows we look at young
 * repositories and rank them by stars per day since creation — i.e. projects
 * that are new *and* gaining stars fast. Established repos that are having a
 * good week are not detectable this way.
 */
const WINDOW: Record<
  PopularWindow,
  { minStars: number; maxAgeDays?: number; minPerDay?: number }
> = {
  alltime: { minStars: 1000 },
  rising: { minStars: 300, maxAgeDays: 365, minPerDay: 3 },
  trending: { minStars: 100, maxAgeDays: 45, minPerDay: 5 },
};

export const GITHUB_RATE_LIMIT_MESSAGE =
  "GitHub search rate limit reached (10 searches/min without a token — set GITHUB_TOKEN for 30/min)";

// One search at a time, process-wide — parallel calls trip GitHub's abuse limits.
const enqueue = serialQueue(150);

function searchUrl(topic: string, window: PopularWindow, now: number): string {
  const { minStars, maxAgeDays } = WINDOW[window];
  const parts = [`topic:${topic}`, `stars:>=${minStars}`, "archived:false"];
  if (maxAgeDays) {
    parts.push(`created:>=${new Date(now - maxAgeDays * DAY_MS).toISOString().slice(0, 10)}`);
  }
  const params = new URLSearchParams({
    q: parts.join(" "),
    sort: "stars",
    order: "desc",
    per_page: "40",
  });
  return `https://api.github.com/search/repositories?${params.toString()}`;
}

export async function fetchGitHub(
  slug: string,
  window: PopularWindow,
  cfg: InterestSources,
  ctx: FetchContext,
): Promise<SourceResult> {
  const now = ctx.now ?? Date.now();
  const token = ctx.env.githubToken?.trim();
  const { minStars, maxAgeDays } = WINDOW[window];
  // Unauthenticated search is 10 requests/minute for the whole server, so
  // spend it where it matters: two topics for the all-time shelf, one otherwise.
  const topics = cfg.github.slice(0, token || window === "alltime" ? 2 : 1);

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "DevArena/1.0 (most-popular)",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const errors: string[] = [];
  const byId = new Map<number, PopularItem>();

  for (const topic of topics) {
    let repos: Repo[];
    try {
      const json = await enqueue(() =>
        getJson<{ items?: Repo[] }>(searchUrl(topic, window, now), {
          headers,
          timeoutMs: 12_000,
        }),
      );
      repos = json.items ?? [];
    } catch (e) {
      const limited =
        e instanceof HttpError &&
        (e.status === 429 || (e.status === 403 && /rate limit|abuse|secondary/i.test(e.message)));
      errors.push(
        limited ? GITHUB_RATE_LIMIT_MESSAGE : `GitHub topic:${topic}: ${errorMessage(e)}`,
      );
      if (limited) break;
      continue;
    }

    for (const repo of repos) {
      const stars = repo.stargazers_count ?? 0;
      const forks = repo.forks_count ?? 0;
      const description = repo.description?.trim();
      if (!repo.id || !repo.full_name || !repo.html_url || byId.has(repo.id)) continue;
      if (repo.fork || repo.archived || repo.disabled) continue;
      if (stars < minStars || !description) continue;
      if (!mostlyLatin(description)) continue;

      const created = repo.created_at ? Date.parse(repo.created_at) : NaN;
      const ageDays = Number.isFinite(created)
        ? Math.max(1, (now - created) / DAY_MS)
        : 9999;
      if (maxAgeDays && ageDays > maxAgeDays + 1) continue;

      const text = repoText(repo.name, description, (repo.topics ?? []).join(" "));
      if (looksInflated({ stars, forks, ageDays, text })) continue;

      const kind: PopularKind = isLearningRepo(
        `${repo.name ?? ""} ${(repo.topics ?? []).join(" ")}`,
        description,
      )
        ? "list"
        : "repo";
      const metrics: PopularItem["metrics"] = [{ key: "stars", value: stars }];
      let score: number;
      if (window === "alltime") {
        score = popularityScore("github", window, stars);
        // A reference nobody has touched in three years has usually rotted.
        const pushed = repo.pushed_at ? Date.parse(repo.pushed_at) : NaN;
        if (Number.isFinite(pushed) && now - pushed > 3 * 365 * DAY_MS) score *= 0.8;
      } else {
        const perDay = Math.round((stars / ageDays) * 10) / 10;
        if (perDay < (WINDOW[window].minPerDay ?? 0)) continue;
        metrics.push({ key: "starsPerDay", value: perDay });
        score = popularityScore("github", window, perDay);
      }
      if (kind === "list") score *= 1.08;
      metrics.push({ key: "forks", value: forks });

      byId.set(repo.id, {
        id: `github:${repo.id}`,
        source: "github",
        kind,
        interest: slug,
        title: repo.full_name,
        url: repo.html_url,
        description: clip(description, 220),
        author: repo.owner?.login,
        thumbnail: repo.owner?.avatar_url
          ? `${repo.owner.avatar_url}${repo.owner.avatar_url.includes("?") ? "&" : "?"}s=96`
          : undefined,
        publishedAt: repo.created_at,
        updatedAt: repo.pushed_at,
        metrics,
        score,
      });
    }
  }

  const sorted = [...byId.values()].sort((a, b) => b.score - a.score);
  // Keep both shelves stocked: learning repos and tools.
  const items = [
    ...sorted.filter((i) => i.kind === "list").slice(0, 12),
    ...sorted.filter((i) => i.kind === "repo").slice(0, 14),
  ].sort((a, b) => b.score - a.score);
  return { items, errors };
}
