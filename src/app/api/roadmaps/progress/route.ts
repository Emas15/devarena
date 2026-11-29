import { recordActivity } from "@/lib/gamification";
import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({
  topicId: z.string().uuid(),
  status: z.enum(["not_started", "learning", "completed", "skipped"]),
  notes: z.string().optional(),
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

  const { topicId, status, notes } = parsed.data;
  const { data: existing } = await supabase
    .from("user_topic_progress")
    .select("status")
    .eq("user_id", user.id)
    .eq("topic_id", topicId)
    .maybeSingle();

  await supabase.from("user_topic_progress").upsert({
    user_id: user.id,
    topic_id: topicId,
    status,
    notes: notes ?? null,
    completed_at: status === "completed" ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  });

  if (status === "completed" && existing?.status !== "completed") {
    await recordActivity(user.id, "complete_topic", undefined, { topicId });
  }

  // Award stage XP when every topic in the camp is completed or skipped.
  if (status === "completed" || status === "skipped") {
    await maybeAwardStageCompletion(supabase, user.id, topicId);
  }

  return NextResponse.json({ ok: true });
}

async function maybeAwardStageCompletion(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  topicId: string,
) {
  const { data: topic } = await supabase
    .from("roadmap_topics")
    .select("id, stage_id")
    .eq("id", topicId)
    .maybeSingle();
  if (!topic?.stage_id) return;

  const { data: stageTopics } = await supabase
    .from("roadmap_topics")
    .select("id")
    .eq("stage_id", topic.stage_id);
  if (!stageTopics?.length) return;

  const ids = (stageTopics as Array<{ id: string }>).map((t) => t.id);
  const { data: progressRows } = await supabase
    .from("user_topic_progress")
    .select("topic_id, status")
    .eq("user_id", userId)
    .in("topic_id", ids);

  const byTopic = new Map(
    ((progressRows ?? []) as Array<{ topic_id: string; status: string }>).map(
      (p) => [p.topic_id, p.status] as const,
    ),
  );
  const allDone = ids.every((id: string) => {
    const s = byTopic.get(id);
    return s === "completed" || s === "skipped";
  });
  if (!allDone) return;

  // Idempotent: skip if we already recorded complete_stage for this stage.
  const { data: prior } = await supabase
    .from("learning_activity")
    .select("id")
    .eq("user_id", userId)
    .eq("activity_type", "complete_stage")
    .contains("metadata", { stageId: topic.stage_id })
    .maybeSingle();
  if (prior) return;

  await recordActivity(userId, "complete_stage", undefined, {
    stageId: topic.stage_id,
    topicId,
  });
}
