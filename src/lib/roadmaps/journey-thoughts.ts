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
 * (Percent-only logic made every camp say "let's get started" at 0%.)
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
      line: "we cleared the whole path — time to apply!",
      hint: "Turn this journey into a portfolio story.",
    };
  }

  if (isFirst && percent === 0) {
    return {
      kind: "prereq",
      line: "umm… let's see the prerequisites first",
      hint: "Peek below, then mark your first topic Learning.",
    };
  }

  if (isFirst) {
    return {
      kind: "start",
      line: campClear
        ? "camp 1 done — ready to walk forward?"
        : "umm… let's get started here",
      hint: `Work through “${stageTitle}” topics, then jump ahead.`,
    };
  }

  if (ratio < 0.34) {
    return {
      kind: "explore",
      line: "ok, foundations first… this camp matters",
      hint: `You're at “${stageTitle}”. Clear it when it clicks.`,
    };
  }

  if (ratio < 0.55) {
    return {
      kind: "mid",
      line: "i am getting better… but way more to go",
      hint: "Keep marking Done — the traveler follows your career camp.",
    };
  }

  if (!isLast && (hasProjects || ratio < 0.8)) {
    return {
      kind: "project",
      line: "now maybe i should make a project…",
      hint: "Use Build for ROI ideas below — demos beat theory.",
    };
  }

  if (isLast) {
    return {
      kind: "late",
      line: "career gate — ship something hireable",
      hint: "Capstone + interview prep. Almost home.",
    };
  }

  return {
    kind: "late",
    line: "almost there — polish before the finish",
    hint: `Finish “${stageTitle}”, then the last camp.`,
  };
}
