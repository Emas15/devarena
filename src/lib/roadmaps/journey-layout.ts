/** Vertical camp path — readable on phones without sideways scroll. */

export type JourneyPoint = { x: number; y: number; order: number };

const VIEW_W = 320;
const PAD_Y = 36;
const MID_X = 160;
/** Horizontal wobble so the strip feels like a trail, not a ruler. */
const AMP = 48;

export function getJourneyViewBox(stageCount = 6) {
  const n = Math.max(1, stageCount);
  const height = PAD_Y * 2 + Math.max(1, n - 1) * 72 + 48;
  return { width: VIEW_W, height, viewBox: `0 0 ${VIEW_W} ${height}` };
}

/** Place stages along a top→bottom zigzag. */
export function stagePoint(stageOrder: number, total: number): JourneyPoint {
  const n = Math.max(1, total);
  const i = Math.max(0, Math.min(n - 1, stageOrder - 1));
  const view = getJourneyViewBox(n);
  const span = view.height - PAD_Y * 2;
  const y = n === 1 ? view.height / 2 : PAD_Y + (span * i) / (n - 1);
  const wave = Math.sin((i / Math.max(1, n - 1)) * Math.PI) * 10;
  const x = MID_X + (i % 2 === 0 ? -AMP : AMP) + wave * 0.2;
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

/** First topic that is not completed/skipped — “next recommended”. */
export function nextRecommendedTopic(
  stages: Array<{
    stage_order: number;
    topics: Array<{ id: string; title: string; status: string }>;
  }>,
): { stageOrder: number; topicId: string; title: string } | null {
  const sorted = [...stages].sort((a, b) => a.stage_order - b.stage_order);
  for (const stage of sorted) {
    for (const topic of stage.topics) {
      if (topic.status !== "completed" && topic.status !== "skipped") {
        return {
          stageOrder: stage.stage_order,
          topicId: topic.id,
          title: topic.title,
        };
      }
    }
  }
  return null;
}
