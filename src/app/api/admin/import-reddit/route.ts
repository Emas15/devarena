import { inferTopics } from "@/lib/adapters/base";
import { INTEREST_KEYWORDS, INTEREST_SUBREDDITS } from "@/lib/constants";
import { createAdminClient } from "@/lib/supabase/admin";
import { createHash } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

export const maxDuration = 60;

const postSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  url: z.string().url().optional(),
  permalink: z.string().optional(),
  author: z.string().optional(),
  selftext: z.string().optional(),
  subreddit: z.string().optional(),
  created_utc: z.number().optional(),
  score: z.number().optional(),
  ups: z.number().optional(),
  num_comments: z.number().optional(),
  thumbnail: z.string().optional(),
  over_18: z.boolean().optional(),
});

const bodySchema = z.object({
  posts: z.array(postSchema).min(1).max(200),
});

function hash(url: string, title: string) {
  return createHash("sha256").update(`${url}|${title}`).digest("hex").slice(0, 40);
}

/** Map a subreddit name back to interest slugs that list it. */
function interestsForSubreddit(subreddit: string | undefined): string[] {
  if (!subreddit) return Object.keys(INTEREST_KEYWORDS);
  const needle = subreddit.replace(/^r\//i, "").toLowerCase();
  const matched: string[] = [];
  for (const [slug, subs] of Object.entries(INTEREST_SUBREDDITS)) {
    if (subs.some((s) => s.toLowerCase() === needle)) matched.push(slug);
  }
  return matched.length ? matched : Object.keys(INTEREST_KEYWORDS);
}

/**
 * Import Reddit posts without Reddit OAuth (option 3).
 * Body: { posts: [{ id, title, permalink, ... }] }
 * Auth: Authorization: Bearer $CRON_SECRET
 */
export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;
  if (secret && auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const db = createAdminClient();
  let upserted = 0;
  let skipped = 0;

  for (const post of parsed.data.posts) {
    if (post.over_18) {
      skipped += 1;
      continue;
    }
    const permalink = post.permalink
      ? post.permalink.startsWith("http")
        ? post.permalink
        : `https://www.reddit.com${post.permalink}`
      : null;
    const originalUrl = permalink || post.url;
    if (!originalUrl) {
      skipped += 1;
      continue;
    }

    const title = post.title.trim();
    const preferred = interestsForSubreddit(post.subreddit);
    const topics = inferTopics(
      [title, post.selftext, post.subreddit],
      preferred,
    );

    const row = {
      external_id: post.id,
      content_hash: hash(originalUrl, title),
      title,
      description: post.selftext?.slice(0, 500) || null,
      body_preview: post.selftext?.slice(0, 800) || null,
      content_type: "reddit",
      source: "reddit",
      author_name: post.author || null,
      author_url: post.author
        ? `https://www.reddit.com/user/${encodeURIComponent(post.author)}`
        : null,
      original_url: originalUrl,
      thumbnail_url:
        post.thumbnail && post.thumbnail.startsWith("http") ? post.thumbnail : null,
      published_at: post.created_utc
        ? new Date(post.created_utc * 1000).toISOString()
        : null,
      retrieved_at: new Date().toISOString(),
      access_status: "external_only",
      topics,
      tags: post.subreddit ? [`r/${post.subreddit}`] : [],
      reading_time_minutes: 2,
      engagement: {
        score: post.score ?? null,
        ups: post.ups ?? null,
        num_comments: post.num_comments ?? null,
        subreddit: post.subreddit ?? null,
      },
      is_active: true,
    };

    const { error } = await db.from("content_items").upsert(row, {
      onConflict: "source,content_hash",
    });
    if (error) skipped += 1;
    else upserted += 1;
  }

  await db
    .from("content_sources")
    .update({
      last_synced_at: new Date().toISOString(),
      last_sync_status: upserted > 0 ? "ok" : "error",
      last_sync_error:
        upserted > 0
          ? null
          : "Import produced no rows (Reddit cloud block / empty payload)",
    })
    .eq("key", "reddit");

  return NextResponse.json({ ok: true, upserted, skipped });
}
