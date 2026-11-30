import { JourneyMap, type JourneyStage } from "@/components/roadmaps/journey-map";
import { TechSkillChip } from "@/components/roadmaps/tech-logos";
import { Badge } from "@/components/ui/badge";
import { getProfile, requireUser } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";

export default async function RoadmapDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { user } = await requireUser();
  const supabase = await createClient();

  const [{ data: roadmap }, profile] = await Promise.all([
    supabase.from("roadmaps").select("*").eq("slug", slug).maybeSingle(),
    getProfile(user.id),
  ]);
  if (!roadmap) notFound();

  const { data: stages } = await supabase
    .from("roadmap_stages")
    .select("id, stage_order, title, description, why_it_matters")
    .eq("roadmap_id", roadmap.id)
    .order("stage_order");

  type StageRow = {
    id: string;
    stage_order: number;
    title: string;
    description: string | null;
    why_it_matters: string | null;
  };
  type TopicRow = {
    id: string;
    stage_id: string;
    title: string;
    description: string | null;
    why_it_matters: string | null;
    project_ideas: string[] | null;
  };
  type ResourceRow = {
    id: string;
    topic_id: string;
    title: string;
    url: string;
    platform: string | null;
    is_free: boolean | null;
    difficulty: string | null;
    resource_type: string | null;
    description: string | null;
  };
  type ProgressRow = { topic_id: string; status: string };

  const stageRows = (stages ?? []) as StageRow[];
  const stageIds = stageRows.map((s) => s.id);

  const { data: topics } = stageIds.length
    ? await supabase
        .from("roadmap_topics")
        .select(
          "id, stage_id, title, description, why_it_matters, project_ideas",
        )
        .in("stage_id", stageIds)
        .order("topic_order")
    : { data: [] as TopicRow[] };

  const topicRows = (topics ?? []) as TopicRow[];
  const topicIds = topicRows.map((t) => t.id);

  const [{ data: resources }, { data: follow }, { data: progress }] =
    await Promise.all([
      topicIds.length
        ? supabase
            .from("roadmap_resources")
            .select(
              "id, topic_id, title, url, platform, is_free, difficulty, resource_type, description",
            )
            .in("topic_id", topicIds)
        : Promise.resolve({ data: [] as ResourceRow[] }),
      supabase
        .from("user_roadmap_follows")
        .select("roadmap_id")
        .eq("user_id", user.id)
        .eq("roadmap_id", roadmap.id)
        .maybeSingle(),
      topicIds.length
        ? supabase
            .from("user_topic_progress")
            .select("topic_id, status")
            .eq("user_id", user.id)
            .in("topic_id", topicIds)
        : Promise.resolve({ data: [] as ProgressRow[] }),
    ]);

  const resourceRows = (resources ?? []) as ResourceRow[];
  const progressRows = (progress ?? []) as ProgressRow[];
  const progressMap = new Map(
    progressRows.map((p) => [p.topic_id, p] as const),
  );

  const experience = profile?.experience_level;
  const emphasizeFoundations =
    experience === "complete_beginner" || experience === "beginner";
  const allowSkipHint =
    experience === "advanced" ||
    experience === "professional" ||
    experience === "intermediate";

  const tip = emphasizeFoundations
    ? "Personalized tip: with your experience level, spend extra time on early foundation camps."
    : allowSkipHint
      ? "Personalized tip: mark topics you already know as Skip to leap ahead on the map."
      : null;

  const overview = roadmap.overview as {
    whatTheyDo?: string;
    problemsSolved?: string;
    typicalDay?: string;
    employers?: string;
    fundamentalSkills?: string[];
  };

  const journeyStages: JourneyStage[] = stageRows.map((stage) => {
    const stageTopics = topicRows.filter((t) => t.stage_id === stage.id);
    return {
      id: stage.id,
      stage_order: stage.stage_order,
      title: stage.title,
      description: stage.description,
      why_it_matters: stage.why_it_matters,
      topics: stageTopics.map((topic) => {
        const status = progressMap.get(topic.id)?.status || "not_started";
        const topicResources = resourceRows.filter(
          (r) => r.topic_id === topic.id,
        );
        return {
          id: topic.id,
          title: topic.title,
          description: topic.description,
          why_it_matters: topic.why_it_matters,
          project_ideas: topic.project_ideas,
          status,
          resources: topicResources.map((resource) => ({
            id: resource.id,
            title: resource.title,
            url: resource.url,
            platform: resource.platform,
            is_free: resource.is_free,
            difficulty: resource.difficulty,
            resource_type: resource.resource_type,
            description: resource.description,
          })),
        };
      }),
    };
  });

  const displayName =
    profile?.full_name?.trim() ||
    profile?.username?.trim()?.replace(/_/g, " ") ||
    null;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <JourneyMap
        roadmapId={roadmap.id}
        title={roadmap.title}
        summary={roadmap.summary}
        category={roadmap.category}
        difficulty={roadmap.difficulty}
        estimatedMonths={roadmap.estimated_months}
        following={Boolean(follow)}
        stages={journeyStages}
        tip={tip}
        username={displayName}
        prerequisites={
          (roadmap.prerequisites as Array<{
            title: string;
            description: string;
          }>) ?? []
        }
      />

      <section className="card-surface space-y-4 p-6">
        <h2 className="font-display text-xl font-bold uppercase tracking-tight">
          Career overview
        </h2>
        <div className="space-y-3 text-sm leading-relaxed">
          <p>
            <strong>What they do:</strong> {overview.whatTheyDo}
          </p>
          <p>
            <strong>Problems they solve:</strong> {overview.problemsSolved}
          </p>
          <p>
            <strong>Typical day:</strong> {overview.typicalDay}
          </p>
          <p>
            <strong>Where they work:</strong> {overview.employers}
          </p>
          {overview.fundamentalSkills?.length ? (
            <div>
              <p className="mb-2 font-semibold">Fundamentals:</p>
              <div className="flex flex-wrap gap-2">
                {overview.fundamentalSkills.map((skill) => (
                  <TechSkillChip key={skill} skill={skill} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="card-surface space-y-3 p-6">
        <h2 className="font-display text-xl font-bold uppercase tracking-tight">
          Prerequisites
        </h2>
        <ul className="space-y-2">
          {(
            roadmap.prerequisites as Array<{
              title: string;
              description: string;
            }>
          ).map((p) => (
            <li key={p.title}>
              <p className="font-medium">{p.title}</p>
              <p className="text-sm text-[color:var(--muted-foreground)]">
                {p.description}
              </p>
            </li>
          ))}
        </ul>
        <div className="pt-2">
          <Badge className="bg-[color:var(--muted)] text-[color:var(--foreground)]">
            Jump any camp — the map never locks you out
          </Badge>
        </div>
      </section>
    </div>
  );
}
