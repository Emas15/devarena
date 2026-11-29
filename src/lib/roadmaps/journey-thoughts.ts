export type JourneyThoughtKind =
  | "prereq"
  | "start"
  | "mid"
  | "project"
  | "late"
  | "done";

export type JourneyThought = {
  kind: JourneyThoughtKind;
  line: string;
  hint?: string;
};

/** Contextual traveler chatter based on career progress + camp position. */
export function resolveJourneyThought(input: {
  percent: number;
  stageOrder: number;
  totalStages: number;
  stageTitle: string;
  hasProjects: boolean;
}): JourneyThought {
  const { percent, stageOrder, totalStages, stageTitle, hasProjects } = input;
  const ratio = totalStages <= 1 ? 0 : (stageOrder - 1) / (totalStages - 1);

  if (percent >= 100) {
    return {
      kind: "done",
      line: "we made it — time to apply and tell the story!",
      hint: "Polish the portfolio case study for this path.",
    };
  }

  if (percent === 0 && stageOrder <= 1) {
    return {
      kind: "prereq",
      line: "umm… let's see the prerequisites first",
      hint: "Check you're ready, then start camp 1.",
    };
  }

  if (percent < 12) {
    return {
      kind: "start",
      line: "umm… let's get started",
      hint: `Open “${stageTitle}” and mark the first topic Learning.`,
    };
  }

  if (ratio < 0.45 || percent < 40) {
    return {
      kind: "mid",
      line: "i am getting better… but way more to go",
      hint: "Clear this camp’s topics to walk forward.",
    };
  }

  if (hasProjects && (ratio < 0.75 || percent < 70)) {
    return {
      kind: "project",
      line: "now maybe i should make a project…",
      hint: "Use the Build for ROI ideas in this camp.",
    };
  }

  return {
    kind: "late",
    line: "almost there — polish skills for interviews",
    hint: "Finish remaining camps and ship one portfolio piece.",
  };
}
