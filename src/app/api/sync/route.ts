import {
  getProfile,
  getUserCareerSlugs,
  getUserInterestSlugs,
} from "@/lib/auth/session";
import { syncContent } from "@/lib/adapters/orchestrator";
import { syncDemoContent } from "@/lib/demo/live-cache";
import { DEMO_INTERESTS, isDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import type { ContentLane } from "@/lib/types";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const FAST_SOURCES = [
  "reddit",
  "youtube",
  "hackernews",
  "medium",
  "devto",
  "hashnode",
  "tech_news",
] as const;

const ADVICE_FAST_SOURCES = ["reddit", "youtube", "medium", "devto"] as const;

function parseLane(raw: unknown): ContentLane {
  return raw === "advice" ? "advice" : "skills";
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const source = typeof body.source === "string" ? body.source : undefined;
    const mode = body.mode === "fast" ? "fast" : "full";
    const lane = parseLane(body.lane);
    const sources = Array.isArray(body.sources)
      ? body.sources.filter((s: unknown): s is string => typeof s === "string")
      : undefined;

    if (isDemoMode()) {
      const { results, upserted } = await syncDemoContent(
        DEMO_INTERESTS,
        source,
      );
      return NextResponse.json({
        ok: true,
        upserted,
        results,
        lane,
        message: "Preview sync (in-memory).",
      });
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const interests = await getUserInterestSlugs(user.id);
    const interestList = interests.length ? interests : undefined;
    const careers =
      lane === "advice" ? await getUserCareerSlugs(user.id) : undefined;
    const profile =
      lane === "advice" ? await getProfile(user.id) : null;
    const experienceLevel = profile?.experience_level ?? null;

    const laneOpts = {
      lane,
      careers,
      experienceLevel,
    };

    // Fast refresh: one round-trip, parallel adapters, capped interests.
    // Advice caps interests tighter so query packs stay small + fast.
    if (mode === "fast" && !source) {
      const results = await syncContent(interestList, undefined, {
        maxInterests: lane === "advice" ? 3 : 5,
        sources: sources?.length
          ? sources
          : lane === "advice"
            ? [...ADVICE_FAST_SOURCES]
            : [...FAST_SOURCES],
        parallel: true,
        ...laneOpts,
      });
      const inserted = results.reduce((sum, r) => sum + (r.inserted ?? 0), 0);
      const updated = results.reduce((sum, r) => sum + (r.updated ?? 0), 0);
      const upserted = results.reduce((sum, r) => sum + r.upserted, 0);
      return NextResponse.json({
        ok: true,
        mode: "fast",
        lane,
        /** Brand-new rows only — use this for "Added N" UX. */
        inserted,
        updated,
        upserted,
        results,
        interests: (interestList ?? []).slice(0, 5),
      });
    }

    const results = await syncContent(
      interestList,
      source,
      source
        ? { maxInterests: mode === "fast" ? 5 : 0, ...laneOpts }
        : {
            maxInterests: mode === "fast" ? 5 : 0,
            sources:
              sources ??
              (lane === "advice" ? [...ADVICE_FAST_SOURCES] : undefined),
            parallel: true,
            ...laneOpts,
          },
    );
    const inserted = results.reduce((sum, r) => sum + (r.inserted ?? 0), 0);
    const updated = results.reduce((sum, r) => sum + (r.updated ?? 0), 0);
    const upserted = results.reduce((sum, r) => sum + r.upserted, 0);

    return NextResponse.json({
      ok: true,
      mode,
      lane,
      inserted,
      updated,
      upserted,
      results,
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Sync failed" },
      { status: 500 },
    );
  }
}
