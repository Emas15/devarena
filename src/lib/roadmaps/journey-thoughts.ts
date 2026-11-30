export type JourneyThoughtKind =
  | "prereq"
  | "start"
  | "explore"
  | "mid"
  | "project"
  | "late"
  | "done";

export type JourneyThought = {
  kind: JourneyThoughtKind;
  line: string;
  hint?: string;
};

/**
 * Thoughts follow the camp you're standing on first, then progress flavor.
 */
export function resolveJourneyThought(input: {
  percent: number;
  stageOrder: number;
  totalStages: number;
  stageTitle: string;
  hasProjects: boolean;
  stageTopicDone: number;
  stageTopicTotal: number;
}): JourneyThought {
  const {
    percent,
    stageOrder,
    totalStages,
    stageTitle,
    hasProjects,
    stageTopicDone,
    stageTopicTotal,
  } = input;

  const last = Math.max(1, totalStages);
  const isLast = stageOrder >= last;
  const isFirst = stageOrder <= 1;
  const ratio = last <= 1 ? 0 : (stageOrder - 1) / (last - 1);
  const campClear =
    stageTopicTotal > 0 && stageTopicDone >= stageTopicTotal;

  if (percent >= 100) {
    return {
      kind: "done",
      line: "Path complete — package this into a portfolio story.",
      hint: "Pick one shipped project and write what you measured.",
    };
  }

  if (isFirst && percent === 0) {
    return {
      kind: "prereq",
      line: "Start with the prerequisites, then mark your first topic Learning.",
      hint: "Expand prerequisites below when you need a checklist.",
    };
  }

  if (isFirst) {
    return {
      kind: "start",
      line: campClear
        ? "Camp 1 clear — walk to the next camp when ready."
        : "Begin here — clear this camp’s topics at your pace.",
      hint: `Focus on “${stageTitle}”, then jump ahead anytime.`,
    };
  }

  if (ratio < 0.34) {
    return {
      kind: "explore",
      line: "Foundations camp — worth finishing before you specialize.",
      hint: `You’re at “${stageTitle}”. Mark Done when it clicks.`,
    };
  }

  if (ratio < 0.55) {
    return {
      kind: "mid",
      line: "Progress is compounding — keep the status buttons honest.",
      hint: "The traveler follows the first unfinished camp.",
    };
  }

  if (!isLast && (hasProjects || ratio < 0.8)) {
    return {
      kind: "project",
      line: "Ship a Build for ROI project from this camp.",
      hint: "Prefer demos with a measurable deliverable over notes alone.",
    };
  }

  if (isLast) {
    return {
      kind: "late",
      line: "Last camp — capstone and interview prep.",
      hint: `Finish “${stageTitle}”, then apply with evidence.`,
    };
  }

  return {
    kind: "late",
    line: "Almost done — polish before the finish line.",
    hint: `Finish “${stageTitle}”, then the last camp.`,
  };
}
