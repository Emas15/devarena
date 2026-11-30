import { getUserInterestSlugs } from "@/lib/auth/session";
import { DEMO_INTERESTS, isDemoMode } from "@/lib/demo/mode";
import {
  POPULAR_SOURCES,
  POPULAR_WINDOWS,
  type PopularSource,
  type PopularWindow,
} from "@/lib/popular/types";
import {
  capInterests,
  expirePopularSource,
  loadPopularSource,
} from "@/lib/popular/server";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

// A cold GitHub or DEV load walks a rate-limited queue; cached loads are instant.
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function parseWindow(raw: unknown): PopularWindow | null {
  return POPULAR_WINDOWS.includes(raw as PopularWindow) ? (raw as PopularWindow) : null;
}

function parseSource(raw: unknown): PopularSource | null {
  return POPULAR_SOURCES.includes(raw as PopularSource) ? (raw as PopularSource) : null;
}

/** Interests come from the signed-in user, never from the request. */
async function interestsForRequest(): Promise<string[] | null> {
  if (isDemoMode()) return capInterests(DEMO_INTERESTS);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  return capInterests(await getUserInterestSlugs(user.id));
}

/** GET /api/popular?source=hackernews&window=alltime → that source's rankings. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const source = parseSource(params.get("source"));
  const window = parseWindow(params.get("window"));
  if (!source || !window) {
    return NextResponse.json({ error: "Unknown source or window" }, { status: 400 });
  }

  const interests = await interestsForRequest();
  if (!interests) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const units = await loadPopularSource(source, interests, window);
  return NextResponse.json(
    { source, window, units },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

/**
 * POST /api/popular { source, window } → expire rankings old enough to be
 * refetched. The client follows up with a GET, which fetches them live.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const source = parseSource(body.source);
  const window = parseWindow(body.window);
  if (!source || !window) {
    return NextResponse.json({ error: "Unknown source or window" }, { status: 400 });
  }

  const interests = await interestsForRequest();
  if (!interests) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const outcome = await expirePopularSource(source, interests, window);
  return NextResponse.json({ source, window, ...outcome });
}
