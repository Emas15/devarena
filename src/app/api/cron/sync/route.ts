import { allCatalogInterestSlugs } from "@/lib/adapters/base";
import { syncContent } from "@/lib/adapters/orchestrator";
import { INTEREST_KEYWORDS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export const maxDuration = 60;

/** Batch size so Hobby cron stays under ~60s across adapters. */
const BATCH_SIZE = 8;

/**
 * Rotate through all catalog interest slugs daily.
 * Prefer slugs seen on active profiles; fill from INTEREST_KEYWORDS.
 */
async function interestsForCron(): Promise<string[]> {
  const catalog = allCatalogInterestSlugs();
  let active: string[] = [];

  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from("user_interests")
      .select("interest_id, interests(slug)")
      .limit(500);

    const counts = new Map<string, number>();
    for (const row of data ?? []) {
      const interest = row.interests as unknown as
        | { slug: string }
        | { slug: string }[]
        | null;
      const slug = Array.isArray(interest) ? interest[0]?.slug : interest?.slug;
      if (!slug) continue;
      if (!INTEREST_KEYWORDS[slug] && !catalog.includes(slug)) continue;
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
    active = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([s]) => s);
  } catch {
    // Service role may be unavailable in some envs — fall through to catalog.
  }

  const ordered = [...new Set([...active, ...catalog])];
  // Day rotation so niche interests get bulk content over the week.
  const day = Math.floor(Date.now() / 86_400_000);
  const start = (day * BATCH_SIZE) % Math.max(ordered.length, 1);
  const batch: string[] = [];
  for (let i = 0; i < Math.min(BATCH_SIZE, ordered.length); i++) {
    batch.push(ordered[(start + i) % ordered.length]!);
  }
  return batch;
}

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const sourceParam =
      url.searchParams.get("source") || url.searchParams.get("sources");
    const sources = sourceParam
      ? sourceParam
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    const interests = await interestsForCron();
    const laneParam = url.searchParams.get("lane");
    // Weekly advice batch so Advice tabs aren't empty for new users.
    const day = Math.floor(Date.now() / 86_400_000);
    const runAdviceOnly = laneParam === "advice";
    const runSkills = laneParam !== "advice";
    const runAdvice =
      runAdviceOnly || (laneParam == null && day % 7 === 0);

    const results: Awaited<ReturnType<typeof syncContent>> = [];

    if (runSkills) {
      const skillsResults = sources?.length
        ? (
            await Promise.all(
              sources.map((source) =>
                syncContent(interests, source, { lane: "skills" }),
              ),
            )
          ).flat()
        : await syncContent(interests, undefined, { lane: "skills" });
      results.push(...skillsResults);
    }

    if (runAdvice) {
      const adviceResults = await syncContent(interests, undefined, {
        lane: "advice",
        maxInterests: 8,
        sources: sources?.length
          ? sources
          : ["reddit", "youtube", "medium", "devto"],
        parallel: true,
      });
      results.push(...adviceResults);
    }

    return NextResponse.json({
      ok: true,
      interests,
      advice: runAdvice,
      results,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Cron sync failed" },
      { status: 500 },
    );
  }
}

export async function GET(request: Request) {
  return POST(request);
}
