import { createClient } from "@/lib/supabase/server";

/** Content-item UUIDs the user has bookmarked (feed Articles / Reddit / YouTube). */
export async function getBookmarkedContentItemIds(
  userId: string,
): Promise<string[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("bookmarks")
    .select("content_item_id")
    .eq("user_id", userId)
    .not("content_item_id", "is", null);

  return (data ?? [])
    .map((row: { content_item_id: string | null }) => row.content_item_id)
    .filter((id: string | null): id is string => Boolean(id));
}
