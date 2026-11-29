import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

/** Canonical site origin for sitemap, OG, and absolute URLs. */
export function getSiteUrl(): string {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/$/, "")}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  return "https://devarena-taupe.vercel.app";
}

export const SITE_NAME = APP_NAME;

export const SITE_TITLE = `${APP_NAME} — Personal Technology Knowledge Hub`;

export const SITE_DESCRIPTION =
  `${APP_TAGLINE}. DevArena is a personalized developer knowledge hub with ` +
  `interest-matched articles, Reddit discussions, YouTube learning, career advice, ` +
  `and stage-based tech career roadmaps — not a generic firehose.`;

/** Brand + category keywords for meta (not keyword-stuffed). */
export const SITE_KEYWORDS = [
  "DevArena",
  "Dev Arena",
  "developer knowledge hub",
  "tech knowledge hub",
  "personalized developer feed",
  "developer career roadmap",
  "software engineer roadmap",
  "learning path for developers",
  "tech career advice",
  "developer articles",
  "programming roadmaps",
  "DevOps roadmap",
  "frontend roadmap",
  "data engineering roadmap",
  "AI engineer roadmap",
  "developer Reddit feed",
  "YouTube for developers",
] as const;

export function absoluteUrl(path = "/"): string {
  const base = getSiteUrl();
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}
