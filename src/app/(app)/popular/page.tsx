import { PopularExplorer } from "@/components/popular/popular-explorer";
import { getUserInterestSlugs, requireUser } from "@/lib/auth/session";
import { interestLabel } from "@/lib/popular/catalog";
import { capInterests } from "@/lib/popular/server";
import {
  POPULAR_WINDOWS,
  type PopularTab,
  type PopularWindow,
} from "@/lib/popular/types";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Most Popular" };

export default async function PopularPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; window?: string; topic?: string }>;
}) {
  const params = await searchParams;
  const { user } = await requireUser();
  const supabase = await createClient();
  const [all, bookmarksRes] = await Promise.all([
    getUserInterestSlugs(user.id),
    supabase.from("popular_bookmarks").select("external_id").eq("user_id", user.id),
  ]);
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
      bookmarkedIds={(bookmarksRes.data ?? [])
        .map((row: { external_id: string }) => row.external_id)
        .filter(Boolean)}
    />
  );
}
