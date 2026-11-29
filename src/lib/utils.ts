import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeDate(date: string | Date | null | undefined): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  const diff = Date.now() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function estimateReadingTime(text: string | null | undefined): number {
  if (!text) return 1;
  const words = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

export function truncate(text: string, max = 160): string {
  if (text.length <= max) return text;
  return text.slice(0, max - 1).trimEnd() + "…";
}

/** Strip tracking params / trailing slash so the same story hashes once. */
export function canonicalizeUrl(url: string): string {
  const raw = url.trim();
  if (!raw) return "";
  try {
    const u = new URL(raw);
    u.hash = "";
    // Drop common tracking / share params
    for (const key of [...u.searchParams.keys()]) {
      if (
        /^(utm_|fbclid|gclid|mc_|ref$|source$|si$)/i.test(key) ||
        key.toLowerCase() === "source"
      ) {
        u.searchParams.delete(key);
      }
    }
    // Medium: collapse /p/{id} and trailing slash variants
    let path = u.pathname.replace(/\/+$/, "") || "/";
    const mediumP = path.match(/\/p\/([a-f0-9]+)$/i);
    if (mediumP && /(^|\.)medium\.com$/i.test(u.hostname)) {
      path = `/p/${mediumP[1]!.toLowerCase()}`;
    }
    u.pathname = path;
    u.hostname = u.hostname.replace(/^www\./i, "").toLowerCase();
    const qs = u.searchParams.toString();
    return `${u.protocol}//${u.hostname}${u.pathname}${qs ? `?${qs}` : ""}`;
  } catch {
    return raw.toLowerCase().replace(/\/+$/, "");
  }
}

export function contentHash(url: string, title: string): string {
  const input = `${canonicalizeUrl(url)}|${title.trim().toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `h${Math.abs(hash)}`;
}
