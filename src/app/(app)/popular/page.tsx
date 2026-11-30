import { PopularExplorer } from "@/components/popular/popular-explorer";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { interestLabel } from "@/lib/popular/catalog";
import { capInterests } from "@/lib/popular/server";
import {
  POPULAR_WINDOWS,
  type PopularTab,
  type PopularWindow,
} from "@/lib/popular/types";

export const dynamic = "force-dynamic";
export const metadata = { title: "Most Popular" };

export default async function PopularPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; window?: string; topic?: string }>;
}) {
  const params = await searchParams;
  const { user } = await requireUser();
  const all = await getUserInterestSlugs(user.id);
  // Same cap as /api/popular, so the chips match what actually gets ranked.
  const ranked = capInterests(all);

  const tab: PopularTab = params.tab === "resources" ? "resources" : "content";
  const window: PopularWindow = POPULAR_WINDOWS.includes(params.window as PopularWindow)
    ? (params.window as PopularWindow)
    : "alltime";

  return (
    <PopularExplorer
      interests={ranked.map((slug) => ({ slug, label: interestLabel(slug) }))}
      totalInterests={all.length}
      initialTab={tab}
      initialWindow={window}
      initialInterest={params.topic ?? null}
    />
  );
}
