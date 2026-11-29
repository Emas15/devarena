/** Compact horizontal winding path (wireframe-style character strip). */

export type JourneyPoint = { x: number; y: number; order: number };

const VIEW_W = 920;
const VIEW_H = 168;
const PAD_X = 48;
const MID_Y = 84;
/** Vertical wobble so the strip feels like a path, not a flat ruler. */
const AMP = 36;

export function getJourneyViewBox() {
  return { width: VIEW_W, height: VIEW_H, viewBox: `0 0 ${VIEW_W} ${VIEW_H}` };
}

/** Place any number of stages along a left→right zigzag. */
export function stagePoint(stageOrder: number, total: number): JourneyPoint {
  const n = Math.max(1, total);
  const i = Math.max(0, Math.min(n - 1, stageOrder - 1));
  const span = VIEW_W - PAD_X * 2;
  const x = n === 1 ? VIEW_W / 2 : PAD_X + (span * i) / (n - 1);
  // Alternate up/down; slight sine so longer paths stay organic
  const wave = Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 8;
  const y = MID_Y + (i % 2 === 0 ? -AMP : AMP) + wave * 0.15;
  return { order: stageOrder, x, y };
}

export function buildJourneyPath(points: JourneyPoint[]): string {
  if (!points.length) return "";
  const sorted = [...points].sort((a, b) => a.order - b.order);
  let d = `M ${sorted[0]!.x} ${sorted[0]!.y}`;
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!;
    const cur = sorted[i]!;
    const mx = (prev.x + cur.x) / 2;
    const my = (prev.y + cur.y) / 2;
    d += ` Q ${mx} ${my} ${cur.x} ${cur.y}`;
  }
  return d;
}

export function stageStatus(
  topicStatuses: string[],
): "completed" | "active" | "upcoming" {
  if (!topicStatuses.length) return "upcoming";
  const done = topicStatuses.every(
    (s) => s === "completed" || s === "skipped",
  );
  if (done) return "completed";
  const started = topicStatuses.some(
    (s) => s === "learning" || s === "completed" || s === "skipped",
  );
  if (started) return "active";
  return "upcoming";
}

export function resolveTravelerStageOrder(
  stages: Array<{ stage_order: number; topicStatuses: string[] }>,
): number {
  const sorted = [...stages].sort((a, b) => a.stage_order - b.stage_order);
  for (const s of sorted) {
    if (stageStatus(s.topicStatuses) !== "completed") return s.stage_order;
  }
  return sorted[sorted.length - 1]?.stage_order ?? 1;
}
