import { Badge } from "@/components/ui/badge";
import { SOURCE_LABELS } from "@/lib/constants";
import { TECH_NEWS_OUTLETS } from "@/lib/tech-news-outlets";
import { cn } from "@/lib/utils";

const SOURCE_COLORS: Record<string, string> = {
  medium: "bg-emerald-600/15 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-300",
  substack: "bg-orange-600/15 text-orange-900 dark:bg-orange-500/10 dark:text-orange-300",
  devto: "bg-sky-600/15 text-sky-900 dark:bg-sky-500/10 dark:text-sky-300",
  hashnode: "bg-blue-600/15 text-blue-900 dark:bg-blue-500/10 dark:text-blue-300",
  hackernews: "bg-amber-600/20 text-amber-950 dark:bg-amber-500/10 dark:text-amber-300",
  reddit: "bg-red-600/15 text-red-900 dark:bg-red-500/10 dark:text-red-300",
  youtube: "bg-rose-600/15 text-rose-900 dark:bg-rose-500/10 dark:text-rose-300",
  github: "bg-violet-600/15 text-violet-900 dark:bg-violet-500/10 dark:text-violet-300",
  x: "bg-zinc-800/15 text-zinc-900 dark:bg-zinc-400/15 dark:text-zinc-200",
  devarena:
    "bg-[color:var(--accent-soft)] text-[color:var(--accent-2)] dark:text-[color:var(--accent)]",
  tech_news: "bg-cyan-600/15 text-cyan-950 dark:bg-cyan-500/10 dark:text-cyan-300",
  engineering_blog:
    "bg-teal-600/15 text-teal-950 dark:bg-teal-500/10 dark:text-teal-300",
};

for (const outlet of Object.values(TECH_NEWS_OUTLETS)) {
  SOURCE_COLORS[outlet.slug] = outlet.badgeClass;
}

export function SourceBadge({
  source,
  label,
  className,
}: {
  source: string;
  /** Override badge text (e.g. outlet name for Tech News). */
  label?: string;
  className?: string;
}) {
  const outlet = TECH_NEWS_OUTLETS[source];
  const text =
    label ?? outlet?.label ?? SOURCE_LABELS[source] ?? source.replace(/-/g, " ");
  return (
    <Badge className={cn(SOURCE_COLORS[source] ?? outlet?.badgeClass ?? "", className)}>
      {text}
    </Badge>
  );
}
