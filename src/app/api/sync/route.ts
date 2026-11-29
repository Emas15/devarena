import { getUserInterestSlugs } from "@/lib/auth/session";
import { syncContent } from "@/lib/adapters/orchestrator";
import { syncDemoContent } from "@/lib/demo/live-cache";
import { DEMO_INTERESTS, isDemoMode } from "@/lib/demo/mode";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export const maxDuration = 60;

const FAST_SOURCES = [
  "reddit",
  "youtube",
  "hackernews",
  "medium",
  "devto",
  "hashnode",
] as const;

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const source = typeof body.source === "string" ? body.source : undefined;
    const mode = body.mode === "fast" ? "fast" : "full";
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

    // Fast refresh: one round-trip, parallel adapters, capped interests.
    if (mode === "fast" && !source) {
      const results = await syncContent(interestList, undefined, {
        maxInterests: 5,
        sources: sources?.length ? sources : [...FAST_SOURCES],
        parallel: true,
      });
      const upserted = results.reduce((sum, r) => sum + r.upserted, 0);
      return NextResponse.json({
        ok: true,
        mode: "fast",
        upserted,
        results,
        interests: (interestList ?? []).slice(0, 5),
      });
    }

    const results = await syncContent(
      interestList,
      source,
      source
        ? { maxInterests: mode === "fast" ? 5 : 0 }
        : {
            maxInterests: mode === "fast" ? 5 : 0,
            sources,
            parallel: true,
          },
    );
    const upserted = results.reduce((sum, r) => sum + r.upserted, 0);

    return NextResponse.json({ ok: true, mode, upserted, results });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Sync failed" },
      { status: 500 },
    );
  }
}
