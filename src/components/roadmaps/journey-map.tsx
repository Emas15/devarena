"use client";

import {
  FollowRoadmapButton,
  TopicStatusControls,
} from "@/components/roadmaps/roadmap-progress";
import {
  JourneyThoughtBubble,
  type PrerequisiteItem,
} from "@/components/roadmaps/journey-thought-bubble";
import { JourneyTraveler } from "@/components/roadmaps/journey-traveler";
import {
  PlatformLogo,
  TechTitledText,
} from "@/components/roadmaps/tech-logos";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  buildJourneyPath,
  getJourneyViewBox,
  nextRecommendedTopic,
  resolveTravelerStageOrder,
  stagePoint,
  stageStatus,
} from "@/lib/roadmaps/journey-layout";
import { parseProjectIdea } from "@/lib/roadmaps/project-ideas";
import { resolveJourneyThought } from "@/lib/roadmaps/journey-thoughts";
import { cn } from "@/lib/utils";
import { ExternalLink, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type JourneyResource = {
  id: string;
  title: string;
  url: string;
  platform: string | null;
  is_free: boolean | null;
  difficulty: string | null;
  resource_type: string | null;
  description?: string | null;
};

export type JourneyTopic = {
  id: string;
  title: string;
  description: string | null;
  why_it_matters: string | null;
  project_ideas: string[] | null;
  status: string;
  resources: JourneyResource[];
};

export type JourneyStage = {
  id: string;
  stage_order: number;
  title: string;
  description: string | null;
  why_it_matters: string | null;
  topics: JourneyTopic[];
};

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function JourneyMap({
  roadmapId,
  title,
  summary,
  category,
  difficulty,
  estimatedMonths,
  following,
  stages,
  tip,
  prerequisites = [],
  username,
}: {
  roadmapId: string;
  title: string;
  summary: string;
  category: string;
  difficulty: string | null;
  estimatedMonths: number | null;
  following: boolean;
  stages: JourneyStage[];
  tip?: string | null;
  prerequisites?: PrerequisiteItem[];
  username?: string | null;
}) {
  const view = useMemo(
    () => getJourneyViewBox(stages.length),
    [stages.length],
  );
  const points = useMemo(
    () => stages.map((s) => stagePoint(s.stage_order, stages.length)),
    [stages],
  );
  const pathD = useMemo(() => buildJourneyPath(points), [points]);
  const panelRef = useRef<HTMLElement | null>(null);

  const [campStages, setCampStages] = useState(stages);
  const progressOrder = useMemo(
    () =>
      resolveTravelerStageOrder(
        stages.map((s) => ({
          stage_order: s.stage_order,
          topicStatuses: s.topics.map((t) => t.status),
        })),
      ),
    [stages],
  );
  const [selectedOrder, setSelectedOrder] = useState(progressOrder);
  const [standOrder, setStandOrder] = useState(progressOrder);
  const [walking, setWalking] = useState(false);
  const walkGen = useRef(0);

  useEffect(() => {
    setCampStages(stages);
  }, [stages]);

  const liveProgressOrder = useMemo(
    () =>
      resolveTravelerStageOrder(
        campStages.map((s) => ({
          stage_order: s.stage_order,
          topicStatuses: s.topics.map((t) => t.status),
        })),
      ),
    [campStages],
  );

  const selected =
    campStages.find((s) => s.stage_order === selectedOrder) ??
    campStages[0] ??
    null;
  const standPoint =
    points.find((p) => p.order === standOrder) ?? points[0] ?? null;

  const completedTopics = campStages.reduce(
    (n, s) => n + s.topics.filter((t) => t.status === "completed").length,
    0,
  );
  const totalTopics =
    campStages.reduce((n, s) => n + s.topics.length, 0) || 1;
  const percent = Math.round((completedTopics / totalTopics) * 100);

  const standStage =
    campStages.find((s) => s.stage_order === standOrder) ??
    campStages[0] ??
    null;

  function patchTopicStatus(topicId: string, status: string) {
    setCampStages((prev) =>
      prev.map((stage) => ({
        ...stage,
        topics: stage.topics.map((t) =>
          t.id === topicId ? { ...t, status } : t,
        ),
      })),
    );
  }
  const stageTopicDone =
    standStage?.topics.filter(
      (t) => t.status === "completed" || t.status === "skipped",
    ).length ?? 0;
  const stageTopicTotal = standStage?.topics.length ?? 0;

  const thought = resolveJourneyThought({
    percent,
    stageOrder: standOrder,
    totalStages: stages.length,
    stageTitle: standStage?.title ?? "this camp",
    hasProjects: Boolean(
      standStage?.topics.some((t) => (t.project_ideas?.length ?? 0) > 0),
    ),
    stageTopicDone,
    stageTopicTotal,
  });

  async function walkTo(targetOrder: number, alsoSelect = true) {
    if (!campStages.length) return;
    const gen = ++walkGen.current;
    if (alsoSelect) setSelectedOrder(targetOrder);

    const orders = campStages.map((s) => s.stage_order).sort((a, b) => a - b);
    const fromIdx = orders.indexOf(standOrder);
    const toIdx = orders.indexOf(targetOrder);
    if (fromIdx < 0 || toIdx < 0) {
      setStandOrder(targetOrder);
      return;
    }
    if (fromIdx === toIdx) return;

    setWalking(true);
    const step = toIdx > fromIdx ? 1 : -1;
    for (let i = fromIdx + step; ; i += step) {
      if (walkGen.current !== gen) return;
      setStandOrder(orders[i]!);
      if (i === toIdx) break;
      await sleep(380);
    }
    if (walkGen.current === gen) setWalking(false);
  }

  function jumpTo(order: number) {
    void walkTo(order, true);
    requestAnimationFrame(() => {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const nextTopic = useMemo(
    () => nextRecommendedTopic(campStages),
    [campStages],
  );

  const campPercent = useMemo(() => {
    if (!selected || !selected.topics.length) return 0;
    const done = selected.topics.filter(
      (t) => t.status === "completed" || t.status === "skipped",
    ).length;
    return Math.round((done / selected.topics.length) * 100);
  }, [selected]);

  const progressBoot = useRef(true);
  useEffect(() => {
    if (progressBoot.current) {
      progressBoot.current = false;
      return;
    }
    if (liveProgressOrder !== standOrder) {
      void walkTo(liveProgressOrder, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liveProgressOrder]);

  const travelerLeftPct = standPoint
    ? (standPoint.x / view.width) * 100
    : 0;
  const travelerTopPct = standPoint
    ? (standPoint.y / view.height) * 100
    : 0;

  return (
    <div className="space-y-5">
      <header className="overflow-hidden rounded-[1.35rem] ink-panel">
        <div className="relative px-4 py-5 sm:px-8 sm:py-7">
          <div className="pointer-events-none absolute -right-8 top-0 h-36 w-36 rounded-full bg-[color:var(--accent)]/25 blur-2xl" />
          <Badge className="bg-white/10 text-[color:var(--accent)]">
            {category}
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-tight text-[color:var(--panel-ink-fg)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[color:var(--panel-ink-fg)]/70">
            {summary}
          </p>
          {estimatedMonths ? (
            <p className="mt-2 text-xs text-[color:var(--panel-ink-fg)]/55">
              Pace assumption: ~{estimatedMonths} months at ~8 hrs/week (adjust
              to your schedule).
            </p>
          ) : null}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <FollowRoadmapButton roadmapId={roadmapId} following={following} />
            <p className="text-sm text-[color:var(--panel-ink-fg)]/65">
              {stages.length} camps
              {estimatedMonths ? ` · ~${estimatedMonths} mo` : ""}
              {" · "}
              {percent}% overall
              {selected ? ` · camp ${campPercent}%` : ""}
              {walking ? " · walking…" : ""}
            </p>
          </div>
          <div
            className="mt-3 h-1.5 max-w-md overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Journey progress"
          >
            <div
              className="h-full rounded-full bg-[color:var(--accent)] transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          {nextTopic ? (
            <p className="mt-3 text-sm text-[color:var(--panel-ink-fg)]/80">
              Next up:{" "}
              <button
                type="button"
                className="font-semibold text-[color:var(--accent)] underline-offset-2 hover:underline"
                onClick={() => jumpTo(nextTopic.stageOrder)}
              >
                {nextTopic.title}
              </button>
              <span className="text-[color:var(--panel-ink-fg)]/55">
                {" "}
                (camp {nextTopic.stageOrder})
              </span>
            </p>
          ) : null}
          {tip ? (
            <p className="mt-3 flex items-start gap-2 text-sm text-[color:var(--accent)]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
              {tip}
            </p>
          ) : null}
        </div>
      </header>

      <div className="flex flex-col gap-5">
        {/* Compact character strip — thought left, winding path right */}
        <section className="card-surface p-3 sm:p-4">
          <div className="mb-2 flex items-baseline justify-between gap-2 px-0.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--accent-2)]">
              {username?.trim()
                ? `${username.trim()}'s Journey`
                : "Your Journey"}
            </p>
            <p className="text-[10px] text-[color:var(--muted-foreground)] sm:text-xs">
              {stages.length} camps · tap to walk
            </p>
          </div>

          <div className="grid gap-3 rounded-2xl border border-[color:var(--border)] bg-[linear-gradient(160deg,#d9cbb8_0%,#cbb89f_45%,#b8a486_100%)] p-3 dark:bg-[linear-gradient(160deg,#2a2218_0%,#1c1610_55%,#14100c_100%)] lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] lg:items-start">
            <JourneyThoughtBubble
              thought={thought}
              prerequisites={prerequisites}
              compact
            />

            <div className="relative mx-auto w-full max-w-sm">
              <svg
                viewBox={view.viewBox}
                className="h-auto w-full"
                role="img"
                aria-label={`${stages.length}-camp vertical journey path`}
              >
                {pathD ? (
                  <>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="rgba(16,12,10,0.3)"
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="2 10"
                    />
                  </>
                ) : null}

                {stages.map((stage) => {
                  const pt = points.find((p) => p.order === stage.stage_order)!;
                  const status = stageStatus(
                    stage.topics.map((t) => t.status),
                  );
                  const isSelected = selectedOrder === stage.stage_order;
                  const isHere = standOrder === stage.stage_order;
                  const isCareer = liveProgressOrder === stage.stage_order;
                  const done = status === "completed";
                  const labelSide = pt.x >= view.width / 2 ? "left" : "right";
                  return (
                    <g
                      key={stage.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      className="cursor-pointer outline-none"
                      onClick={() => jumpTo(stage.stage_order)}
                      role="button"
                      tabIndex={0}
                      aria-label={`Camp ${stage.stage_order}: ${stage.title}`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          jumpTo(stage.stage_order);
                        }
                      }}
                    >
                      {isHere ? (
                        <>
                          <circle
                            r={34}
                            fill="none"
                            stroke="#e8a45a"
                            strokeWidth="2.5"
                            strokeDasharray="10 8"
                            strokeLinecap="round"
                            className="animate-journey-orbit origin-center"
                            style={{ transformBox: "fill-box" }}
                          />
                          <circle
                            r={42}
                            fill="none"
                            stroke="#c4783a"
                            strokeWidth="1.5"
                            strokeDasharray="6 12"
                            strokeLinecap="round"
                            className="animate-journey-orbit-rev origin-center opacity-80"
                            style={{ transformBox: "fill-box" }}
                          />
                        </>
                      ) : null}
                      <circle
                        r={isSelected || isHere ? 22 : 20}
                        fill={done ? "#d97706" : "#fffdf9"}
                        stroke={
                          isSelected
                            ? "#1a1410"
                            : isCareer
                              ? "#e8a45a"
                              : "rgba(16,12,10,0.4)"
                        }
                        strokeWidth={isSelected || isHere ? 3 : 2}
                      />
                      {done ? (
                        <path
                          d="M-6 0 L-2 5 L7 -6"
                          fill="none"
                          stroke="#fffdf9"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : (
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="14"
                          fontWeight="800"
                          fill="#1a1410"
                          style={{
                            fontFamily:
                              "ui-sans-serif, system-ui, sans-serif",
                          }}
                        >
                          {stage.stage_order}
                        </text>
                      )}
                      <text
                        x={labelSide === "right" ? 30 : -30}
                        y={5}
                        textAnchor={labelSide === "right" ? "start" : "end"}
                        fontSize="11"
                        fontWeight="700"
                        fill="#1a1410"
                        className="pointer-events-none dark:fill-[#f5ebe0]"
                        style={{
                          fontFamily: "ui-sans-serif, system-ui, sans-serif",
                        }}
                      >
                        {stage.title.length > 22
                          ? `${stage.title.slice(0, 20)}…`
                          : stage.title}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {standPoint ? (
                <div
                  className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[118%] transition-[left,top] duration-500 ease-out"
                  style={{
                    left: `${travelerLeftPct}%`,
                    top: `${travelerTopPct}%`,
                  }}
                >
                  <div
                    className={cn(
                      "w-10 sm:w-11",
                      walking ? "animate-journey-walk" : "animate-journey-bob",
                    )}
                  >
                    <JourneyTraveler className="h-10 w-10 sm:h-11 sm:w-11" />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* Roadmap / camp content */}
        <section
          id="stage-camp-panel"
          ref={panelRef}
          className="card-surface overflow-hidden"
        >
          {selected ? (
            <div>
              <div className="space-y-3 px-5 py-5 sm:px-7 sm:py-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-2xl">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--accent-2)]">
                      Camp {selected.stage_order} / {stages.length}
                    </p>
                    <TechTitledText
                      as="h3"
                      text={selected.title}
                      logoSize={18}
                      className="mt-1 font-display text-xl font-bold uppercase tracking-tight sm:text-2xl"
                    />
                    <p className="mt-2 text-sm leading-relaxed text-[color:var(--muted-foreground)]">
                      {selected.description}
                    </p>
                    {selected.why_it_matters ? (
                      <p className="mt-2 text-sm leading-relaxed">
                        <span className="font-semibold">Why it matters — </span>
                        {selected.why_it_matters}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stages.map((s) => (
                      <Button
                        key={s.id}
                        size="sm"
                        variant={
                          s.stage_order === selected.stage_order
                            ? "primary"
                            : "outline"
                        }
                        aria-label={`Camp ${s.stage_order}: ${s.title}`}
                        aria-pressed={s.stage_order === selected.stage_order}
                        onClick={() => jumpTo(s.stage_order)}
                      >
                        {s.stage_order}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-7 border-t border-[color:var(--border)] px-5 py-5 sm:px-7 sm:py-6">
                {selected.topics.map((topic, idx) => {
                  const free = topic.resources.filter(
                    (r) => r.is_free !== false,
                  );
                  const paid = topic.resources.filter(
                    (r) => r.is_free === false,
                  );
                  return (
                    <article
                      key={topic.id}
                      className="space-y-4 border-b border-[color:var(--border)] pb-7 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 max-w-2xl">
                          <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[color:var(--foreground)]/70 sm:text-sm">
                            Topic {idx + 1}
                          </p>
                          <TechTitledText
                            as="h4"
                            text={topic.title}
                            logoSize={18}
                            className="mt-1 text-lg font-semibold tracking-tight sm:text-xl"
                          />
                          <p className="mt-2 text-sm leading-relaxed text-[color:var(--muted-foreground)] sm:text-[15px]">
                            {topic.description}
                          </p>
                          {topic.why_it_matters ? (
                            <p className="mt-2 text-sm leading-relaxed">
                              <span className="font-semibold">Why — </span>
                              {topic.why_it_matters}
                            </p>
                          ) : null}
                        </div>
                        <TopicStatusControls
                          topicId={topic.id}
                          status={topic.status}
                          onChanged={(status) =>
                            patchTopicStatus(topic.id, status)
                          }
                        />
                      </div>

                      {topic.project_ideas?.length ? (
                        <div className="rounded-xl bg-[color:var(--muted)]/35 px-4 py-3">
                          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)]">
                            Build for ROI
                          </p>
                          <ul className="mt-2 space-y-3 text-sm text-[color:var(--muted-foreground)]">
                            {topic.project_ideas.map((idea) => {
                              const parsed = parseProjectIdea(idea);
                              if ("goal" in parsed) {
                                return (
                                  <li
                                    key={idea}
                                    className="rounded-lg border border-[color:var(--border)] bg-[color:var(--card)]/60 px-3 py-2"
                                  >
                                    <p className="font-medium text-[color:var(--foreground)]">
                                      {parsed.goal}
                                    </p>
                                    <p className="mt-1 text-xs leading-relaxed">
                                      {parsed.scope}
                                    </p>
                                    <p className="mt-1 text-[11px]">
                                      {parsed.difficulty} · ~
                                      {parsed.estimated_hours}h · Deliverable:{" "}
                                      {parsed.deliverable}
                                    </p>
                                  </li>
                                );
                              }
                              return (
                                <li key={idea} className="flex gap-2">
                                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]" />
                                  <span>{parsed.line}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ) : null}

                      <div className="grid gap-5 md:grid-cols-2">
                        {free.length ? (
                          <ResourceGroup label="Best free" resources={free} />
                        ) : null}
                        {paid.length ? (
                          <ResourceGroup label="Best paid" resources={paid} />
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-[color:var(--muted-foreground)]">
              Select a camp to begin.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function ResourceGroup({
  label,
  resources,
}: {
  label: string;
  resources: JourneyResource[];
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)]">
        {label}
      </p>
      {resources.map((resource) => (
        <a
          key={resource.id}
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "flex items-start justify-between gap-3 rounded-xl border border-[color:var(--border)] px-3 py-2.5 text-sm transition-colors",
            "bg-[color:var(--card)] hover:border-[color:var(--ink)]",
          )}
        >
          <div className="min-w-0">
            <p className="font-medium">{resource.title}</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-[color:var(--muted-foreground)]">
              <PlatformLogo platform={resource.platform} size={11} />
              <span>
                {resource.platform || "Resource"}
                {resource.is_free === false ? " · Paid" : " · Free"}
                {resource.difficulty ? ` · ${resource.difficulty}` : ""}
              </span>
            </p>
            {resource.description ? (
              <p className="mt-1 text-[11px] leading-snug text-[color:var(--muted-foreground)]">
                {resource.description}
              </p>
            ) : null}
          </div>
          <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
        </a>
      ))}
    </div>
  );
}
