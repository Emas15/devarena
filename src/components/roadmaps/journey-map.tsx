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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  bubbleAlign,
  buildJourneyPath,
  getJourneyViewBox,
  resolveTravelerStageOrder,
  stagePoint,
  stageStatus,
} from "@/lib/roadmaps/journey-layout";
import { resolveJourneyThought } from "@/lib/roadmaps/journey-thoughts";
import { cn } from "@/lib/utils";
import { ExternalLink, Lock, MapPin, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

export type JourneyResource = {
  id: string;
  title: string;
  url: string;
  platform: string | null;
  is_free: boolean | null;
  difficulty: string | null;
  resource_type: string | null;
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
}) {
  const view = getJourneyViewBox();
  const points = useMemo(
    () => stages.map((s) => stagePoint(s.stage_order, stages.length)),
    [stages],
  );
  const pathD = useMemo(() => buildJourneyPath(points), [points]);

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

  const selected =
    stages.find((s) => s.stage_order === selectedOrder) ?? stages[0] ?? null;
  const standPoint =
    points.find((p) => p.order === standOrder) ?? points[0] ?? null;

  const completedTopics = stages.reduce(
    (n, s) => n + s.topics.filter((t) => t.status === "completed").length,
    0,
  );
  const totalTopics = stages.reduce((n, s) => n + s.topics.length, 0) || 1;
  const percent = Math.round((completedTopics / totalTopics) * 100);

  const standStage =
    stages.find((s) => s.stage_order === standOrder) ?? stages[0] ?? null;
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

  const align = standPoint
    ? bubbleAlign(standPoint.x, view.width)
    : "center";

  async function walkTo(targetOrder: number, alsoSelect = true) {
    if (!stages.length) return;
    const gen = ++walkGen.current;
    if (alsoSelect) setSelectedOrder(targetOrder);

    const orders = stages.map((s) => s.stage_order).sort((a, b) => a - b);
    const fromIdx = orders.indexOf(standOrder);
    const toIdx = orders.indexOf(targetOrder);
    if (fromIdx < 0 || toIdx < 0) {
      setStandOrder(targetOrder);
      return;
    }
    if (fromIdx === toIdx) {
      if (alsoSelect) setSelectedOrder(targetOrder);
      return;
    }

    setWalking(true);
    const step = toIdx > fromIdx ? 1 : -1;
    for (let i = fromIdx + step; ; i += step) {
      if (walkGen.current !== gen) return;
      setStandOrder(orders[i]!);
      if (i === toIdx) break;
      await sleep(420);
    }
    if (walkGen.current === gen) setWalking(false);

    const el = document.getElementById(`stage-camp-panel`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function jumpTo(order: number) {
    void walkTo(order, true);
  }

  const progressBoot = useRef(true);
  useEffect(() => {
    if (progressBoot.current) {
      progressBoot.current = false;
      return;
    }
    if (progressOrder !== standOrder) {
      void walkTo(progressOrder, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressOrder]);

  const travelerLeftPct = standPoint
    ? (standPoint.x / view.width) * 100
    : 0;
  const travelerTopPct = standPoint
    ? (standPoint.y / view.height) * 100
    : 0;

  const travelerTransform =
    align === "left"
      ? "translate(-12%, -100%)"
      : align === "right"
        ? "translate(-88%, -100%)"
        : "translate(-50%, -100%)";

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-[1.35rem] ink-panel">
        <div className="relative px-4 py-6 sm:px-8 sm:py-8">
          <div className="pointer-events-none absolute -right-8 top-0 h-36 w-36 rounded-full bg-[color:var(--accent)]/25 blur-2xl" />
          <Badge className="bg-white/10 text-[color:var(--accent)]">
            {category}
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-bold uppercase tracking-tight text-[color:var(--panel-ink-fg)] sm:text-5xl">
            {title}
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-[color:var(--panel-ink-fg)]/70 sm:text-base">
            {summary}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <FollowRoadmapButton roadmapId={roadmapId} following={following} />
            <p className="text-sm text-[color:var(--panel-ink-fg)]/65">
              {difficulty ?? "path"}
              {estimatedMonths ? ` · ~${estimatedMonths} months` : ""}
              {" · "}
              {percent}% complete
              {walking ? " · walking…" : ""}
            </p>
          </div>
          <div className="mt-4 h-2 max-w-md overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[color:var(--accent)] transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          {tip ? (
            <p className="mt-4 flex items-start gap-2 text-sm text-[color:var(--accent)]">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
              {tip}
            </p>
          ) : null}
        </div>
      </header>

      {/* Vertical stack: character map on top, career camp below */}
      <div className="flex flex-col gap-6">
        <section className="card-surface relative p-3 sm:p-5">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2 px-1">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--accent-2)]">
                Character & movement
              </p>
              <h2 className="font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
                Your expedition
              </h2>
            </div>
            <p className="text-xs text-[color:var(--muted-foreground)]">
              Tap a camp — traveler walks + thought updates
            </p>
          </div>

          {/* overflow-visible so bubble/traveler never clip */}
          <div className="relative overflow-x-auto overflow-y-visible rounded-2xl border border-[color:var(--border)] bg-[linear-gradient(160deg,#d9cbb8_0%,#cbb89f_40%,#b8a486_100%)] dark:bg-[linear-gradient(160deg,#2a2218_0%,#1c1610_50%,#14100c_100%)]">
            <div className="relative mx-auto min-w-[40rem] max-w-5xl px-2 pb-4 pt-2">
              <svg
                viewBox={view.viewBox}
                className="h-auto min-h-[26rem] w-full"
                role="img"
                aria-label="Interactive roadmap journey map"
              >
                <defs>
                  <pattern
                    id="journey-grain"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <circle cx="4" cy="6" r="1" fill="rgba(16,12,10,0.08)" />
                    <circle
                      cx="22"
                      cy="18"
                      r="1.2"
                      fill="rgba(16,12,10,0.06)"
                    />
                    <circle
                      cx="32"
                      cy="30"
                      r="0.8"
                      fill="rgba(255,255,255,0.05)"
                    />
                  </pattern>
                </defs>
                <rect
                  width={view.width}
                  height={view.height}
                  fill="url(#journey-grain)"
                />
                <path
                  d="M0 620 Q 180 540 360 600 T 720 560 T 1000 620 L 1000 780 L 0 780 Z"
                  fill="rgba(90,120,70,0.22)"
                />
                <path
                  d="M0 680 Q 250 620 500 660 T 1000 640 L 1000 780 L 0 780 Z"
                  fill="rgba(70,100,60,0.18)"
                />

                {pathD ? (
                  <>
                    <path
                      d={pathD}
                      fill="none"
                      stroke="rgba(16,12,10,0.35)"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={pathD}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="2 14"
                      className="opacity-90"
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
                  const isCareer = progressOrder === stage.stage_order;
                  return (
                    <g
                      key={stage.id}
                      transform={`translate(${pt.x}, ${pt.y})`}
                      className="cursor-pointer"
                      onClick={() => jumpTo(stage.stage_order)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          jumpTo(stage.stage_order);
                        }
                      }}
                    >
                      <circle
                        r={isSelected || isHere ? 34 : 28}
                        fill={
                          status === "completed"
                            ? "var(--accent)"
                            : status === "active"
                              ? "var(--card)"
                              : "rgba(255,253,249,0.85)"
                        }
                        stroke={
                          isSelected
                            ? "var(--ink)"
                            : isCareer
                              ? "var(--accent-2)"
                              : status === "completed"
                                ? "var(--accent-2)"
                                : "rgba(16,12,10,0.35)"
                        }
                        strokeWidth={isSelected || isHere ? 4 : 2.5}
                      />
                      {status === "completed" ? (
                        <path
                          d="M-8 0 L-3 6 L9 -8"
                          fill="none"
                          stroke="var(--accent-foreground)"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ) : (
                        <text
                          textAnchor="middle"
                          dominantBaseline="central"
                          fontSize="14"
                          fontWeight="700"
                          fill="var(--ink)"
                        >
                          {stage.stage_order}
                        </text>
                      )}
                      <text
                        y={48}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="700"
                        fill="var(--ink)"
                        className="pointer-events-none"
                      >
                        {stage.title.length > 18
                          ? `${stage.title.slice(0, 16)}…`
                          : stage.title}
                      </text>
                      {isCareer ? (
                        <circle
                          r={42}
                          fill="none"
                          stroke="var(--accent-2)"
                          strokeWidth="2"
                          strokeDasharray="4 6"
                          className="animate-signal-pulse opacity-70"
                        />
                      ) : null}
                    </g>
                  );
                })}
              </svg>

              {standPoint ? (
                <div
                  className="pointer-events-none absolute z-20 transition-[left,top] duration-500 ease-out"
                  style={{
                    left: `${travelerLeftPct}%`,
                    top: `${travelerTopPct}%`,
                    transform: travelerTransform,
                  }}
                >
                  <div
                    className={cn(
                      "mb-2 flex",
                      align === "left"
                        ? "justify-start"
                        : align === "right"
                          ? "justify-end"
                          : "justify-center",
                    )}
                  >
                    <JourneyThoughtBubble
                      thought={thought}
                      prerequisites={prerequisites}
                      align={align}
                    />
                  </div>
                  <div
                    className={cn(
                      "w-14",
                      align === "left"
                        ? "ml-4"
                        : align === "right"
                          ? "ml-auto mr-4"
                          : "mx-auto",
                      walking ? "animate-journey-walk" : "animate-journey-bob",
                    )}
                  >
                    <JourneyTraveler className="h-14 w-14" />
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-3 px-1 text-xs text-[color:var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[color:var(--accent)]" />{" "}
              Cleared
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[color:var(--accent-2)]" />{" "}
              Career camp
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> Tap any camp to walk
            </span>
          </div>
        </section>

        <section
          id="stage-camp-panel"
          className="card-surface overflow-hidden"
        >
          {selected ? (
            <div className="space-y-0">
              <div className="space-y-4 px-5 py-6 sm:px-8 sm:py-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="max-w-2xl">
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[color:var(--accent-2)]">
                      Camp {selected.stage_order} of {stages.length}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold uppercase tracking-tight sm:text-3xl">
                      {selected.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[color:var(--muted-foreground)] sm:text-base">
                      {selected.description}
                    </p>
                    {selected.why_it_matters ? (
                      <p className="mt-3 text-sm leading-relaxed">
                        <span className="font-semibold">Why it matters — </span>
                        {selected.why_it_matters}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {stages.map((s) => (
                      <Button
                        key={s.id}
                        size="sm"
                        variant={
                          s.stage_order === selected.stage_order
                            ? "primary"
                            : "outline"
                        }
                        onClick={() => jumpTo(s.stage_order)}
                      >
                        {s.stage_order}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-8 border-t border-[color:var(--border)] px-5 py-6 sm:px-8 sm:py-8">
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
                      className="space-y-5 border-b border-[color:var(--border)] pb-8 last:border-b-0 last:pb-0"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                        <div className="min-w-0 max-w-2xl">
                          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[color:var(--muted-foreground)]">
                            Topic {idx + 1}
                          </p>
                          <h4 className="mt-1 text-lg font-semibold tracking-tight">
                            {topic.title}
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-[color:var(--muted-foreground)]">
                            {topic.description}
                          </p>
                          {topic.why_it_matters ? (
                            <p className="mt-3 text-sm leading-relaxed">
                              <span className="font-semibold">Why — </span>
                              {topic.why_it_matters}
                            </p>
                          ) : null}
                        </div>
                        <TopicStatusControls
                          topicId={topic.id}
                          status={topic.status}
                        />
                      </div>

                      {topic.project_ideas?.length ? (
                        <div className="rounded-xl bg-[color:var(--muted)]/40 px-4 py-3 sm:px-5">
                          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--accent-2)]">
                            Build for ROI
                          </p>
                          <ul className="mt-2 space-y-1.5 text-sm text-[color:var(--muted-foreground)]">
                            {topic.project_ideas.map((idea) => (
                              <li key={idea} className="flex gap-2">
                                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]" />
                                <span>{idea}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : null}

                      <div className="grid gap-6 md:grid-cols-2">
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
            <div className="flex items-center justify-center p-12 text-sm text-[color:var(--muted-foreground)]">
              Select a camp on the map to begin.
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
    <div className="space-y-2.5">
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
            "flex items-start justify-between gap-3 rounded-xl border border-[color:var(--border)] px-3.5 py-3 text-sm transition-colors",
            "bg-[color:var(--card)] hover:border-[color:var(--ink)]",
          )}
        >
          <div className="min-w-0">
            <p className="font-medium">{resource.title}</p>
            <p className="mt-0.5 text-[color:var(--muted-foreground)]">
              {resource.platform || "Resource"}
              {resource.is_free === false ? " · Paid" : " · Free"}
              {resource.difficulty ? ` · ${resource.difficulty}` : ""}
            </p>
          </div>
          <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 opacity-60" />
        </a>
      ))}
    </div>
  );
}
