import { createClient } from "@/lib/supabase/server";
import { recordActivity } from "@/lib/gamification";
import { NextResponse } from "next/server";
import { z } from "zod";

const popularItemSchema = z.object({
  id: z.string().min(1).max(320),
  source: z.string().min(1).max(40),
  kind: z.string().min(1).max(40),
  title: z.string().min(1).max(500),
  url: z.string().url().max(2000),
  discussionUrl: z.string().max(2000).optional(),
  description: z.string().max(2000).optional(),
  author: z.string().max(200).optional(),
  thumbnail: z.string().max(2000).optional(),
  interest: z.string().max(120).optional(),
  host: z.string().max(200).optional(),
  onX: z.boolean().optional(),
  metrics: z
    .array(
      z.object({
        key: z.string(),
        value: z.number(),
      }),
    )
    .max(8)
    .optional(),
  publishedAt: z.string().min(1).max(80).optional(),
});

const schema = z.object({
  contentItemId: z.string().uuid().optional(),
  blogId: z.string().uuid().optional(),
  popularExternalId: z.string().min(1).max(320).optional(),
  popularItem: popularItemSchema.optional(),
  action: z.enum(["add", "remove"]).default("add"),
});

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { contentItemId, blogId, popularExternalId, popularItem, action } = parsed.data;
  if (!contentItemId && !blogId && !popularItem && !popularExternalId) {
    return NextResponse.json(
      { error: "contentItemId, blogId, or popularItem required" },
      { status: 400 },
    );
  }

  if (popularItem || popularExternalId) {
    const externalId = popularItem?.id ?? popularExternalId!;
    if (action === "remove") {
      await supabase
        .from("popular_bookmarks")
        .delete()
        .eq("user_id", user.id)
        .eq("external_id", externalId);
      return NextResponse.json({ ok: true });
    }
    if (!popularItem) {
      return NextResponse.json({ error: "popularItem required to add" }, { status: 400 });
    }
    const { error } = await supabase.from("popular_bookmarks").upsert(
      {
        user_id: user.id,
        external_id: popularItem.id,
        source: popularItem.source,
        kind: popularItem.kind,
        title: popularItem.title,
        url: popularItem.url,
        discussion_url: popularItem.discussionUrl ?? null,
        description: popularItem.description ?? null,
        author: popularItem.author ?? null,
        thumbnail_url: popularItem.thumbnail ?? null,
        interest: popularItem.interest ?? null,
        host: popularItem.host ?? null,
        on_x: popularItem.onX ?? false,
        metrics: popularItem.metrics ?? [],
        published_at: popularItem.publishedAt ?? null,
      },
      { onConflict: "user_id,external_id" },
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    // If the same URL already exists in the feed store, bookmark that too
    // so Articles / Home / Reddit / YouTube show the filled icon.
    if (popularItem.url) {
      const { data: matched } = await supabase
        .from("content_items")
        .select("id")
        .eq("original_url", popularItem.url)
        .limit(1)
        .maybeSingle();
      if (matched?.id) {
        await supabase.from("bookmarks").upsert(
          {
            user_id: user.id,
            content_item_id: matched.id,
            blog_id: null,
          },
          { onConflict: "user_id,content_item_id" },
        );
      }
    }
    await recordActivity(user.id, "bookmark");
    return NextResponse.json({ ok: true });
  }

  if (action === "remove") {
    let q = supabase.from("bookmarks").delete().eq("user_id", user.id);
    if (contentItemId) q = q.eq("content_item_id", contentItemId);
    if (blogId) q = q.eq("blog_id", blogId);
    await q;
    return NextResponse.json({ ok: true });
  }

  await supabase.from("bookmarks").upsert(
    {
      user_id: user.id,
      content_item_id: contentItemId ?? null,
      blog_id: blogId ?? null,
    },
    { onConflict: contentItemId ? "user_id,content_item_id" : "user_id,blog_id" },
  );
  await recordActivity(user.id, "bookmark");
  return NextResponse.json({ ok: true });
}
