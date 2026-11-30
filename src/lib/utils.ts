import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatFeedDate, readingMinutesFromText } from "@/lib/content-quality";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export { formatFeedDate as formatRelativeDate, readingMinutesFromText };

/** Prefer readingMinutesFromText; this always returns a number for blog APIs. */
export function estimateReadingTime(text: string | null | undefined): number {
  return readingMinutesFromText(text) ?? 1;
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

export function contentHash(url: string, title: string): string {
  const input = `${url.trim().toLowerCase()}|${title.trim().toLowerCase()}`;
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `h${Math.abs(hash)}`;
}
