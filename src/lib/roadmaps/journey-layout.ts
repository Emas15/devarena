/** Serpentine world-path positions for roadmap stages (SVG viewBox coords). */

export type JourneyPoint = { x: number; y: number; order: number };

const VIEW_W = 1000;
/** Extra headroom so traveler + thought bubble never clip the top edge. */
const VIEW_H = 780;
const COLS = 3;
const START_X = 180;
const START_Y = 200;
const GAP_X = 280;
const GAP_Y = 200;

export function getJourneyViewBox() {
  return { width: VIEW_W, height: VIEW_H, viewBox: `0 0 ${VIEW_W} ${VIEW_H}` };
}

export function stagePoint(stageOrder: number, total: number): JourneyPoint {
  const i = Math.max(0, stageOrder - 1);
  const row = Math.floor(i / COLS);
  let col = i % COLS;
  if (row % 2 === 1) col = COLS - 1 - col;
  const jitter = (i % 2 === 0 ? -10 : 10) * (total > 4 ? 1 : 0.5);
  return {
    order: stageOrder,
    x: START_X + col * GAP_X,
    y: START_Y + row * GAP_Y + jitter,
  };
}

export function buildJourneyPath(points: JourneyPoint[]): string {
  if (!points.length) return "";
  const sorted = [...points].sort((a, b) => a.order - b.order);
  let d = `M ${sorted[0]!.x} ${sorted[0]!.y}`;
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]!;
    const cur = sorted[i]!;
    const mx = (prev.x + cur.x) / 2;
    const my = (prev.y + cur.y) / 2 + (prev.y < cur.y ? 28 : -28);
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

/** First incomplete stage, or last if all done. */
export function resolveTravelerStageOrder(
  stages: Array<{ stage_order: number; topicStatuses: string[] }>,
): number {
  const sorted = [...stages].sort((a, b) => a.stage_order - b.stage_order);
  for (const s of sorted) {
    if (stageStatus(s.topicStatuses) !== "completed") return s.stage_order;
  }
  return sorted[sorted.length - 1]?.stage_order ?? 1;
}

/** Keep thought bubble inside the map horizontally. */
export function bubbleAlign(
  x: number,
  width: number,
): "left" | "center" | "right" {
  if (x < width * 0.28) return "left";
  if (x > width * 0.72) return "right";
  return "center";
}
