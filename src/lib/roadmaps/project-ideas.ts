import type { ResourceDifficulty } from "@/lib/roadmaps/types";

export type SeedProject = {
  goal: string;
  scope: string;
  difficulty: ResourceDifficulty;
  estimated_hours: number;
  deliverable: string;
};

/** Serialize structured projects into DB text[] while keeping UI parseable. */
export function serializeProject(p: SeedProject | string): string {
  if (typeof p === "string") return p;
  return [
    `Goal: ${p.goal}`,
    `Scope: ${p.scope}`,
    `Difficulty: ${p.difficulty}`,
    `Hours: ~${p.estimated_hours}`,
    `Deliverable: ${p.deliverable}`,
  ].join(" · ");
}

export function parseProjectIdea(raw: string): SeedProject | { line: string } {
  const goal = raw.match(/Goal:\s*([^·]+)/i)?.[1]?.trim();
  const scope = raw.match(/Scope:\s*([^·]+)/i)?.[1]?.trim();
  const difficulty = raw
    .match(/Difficulty:\s*(beginner|intermediate|advanced)/i)?.[1]
    ?.toLowerCase() as ResourceDifficulty | undefined;
  const hoursRaw = raw.match(/Hours:\s*~?(\d+)/i)?.[1];
  const deliverable = raw.match(/Deliverable:\s*(.+)$/i)?.[1]?.trim();
  if (goal && scope && difficulty && hoursRaw && deliverable) {
    return {
      goal,
      scope,
      difficulty,
      estimated_hours: Number(hoursRaw),
      deliverable,
    };
  }
  return { line: raw };
}
