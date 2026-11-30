export class HttpError extends Error {
  status: number;
  /** Seconds until the upstream says we may retry (rate limits). */
  retryAfter?: number;

  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

const DEFAULT_TIMEOUT_MS = 9000;

async function request(
  url: string,
  init: { headers?: Record<string, string>; timeoutMs?: number; method?: string; body?: string },
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(),
    init.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  );
  try {
    return await fetch(url, {
      method: init.method ?? "GET",
      headers: init.headers,
      body: init.body,
      signal: controller.signal,
      // Popularity data is cached one level up, per (source, interest, window).
      cache: "no-store",
    });
  } catch (e) {
    const aborted = e instanceof Error && e.name === "AbortError";
    const cause =
      e instanceof Error && e.cause && typeof e.cause === "object"
        ? String((e.cause as { code?: string }).code ?? "")
        : "";
    throw new HttpError(
      aborted
        ? "timed out"
        : `network error${cause ? ` (${cause})` : ""}`,
      0,
    );
  } finally {
    clearTimeout(timer);
  }
}

function retryAfterSeconds(res: Response): number | undefined {
  const header = res.headers.get("retry-after");
  if (header && /^\d+$/.test(header)) return Number(header);
  const reset = res.headers.get("x-ratelimit-reset");
  if (reset && /^\d+$/.test(reset)) {
    const seconds = Number(reset) - Math.floor(Date.now() / 1000);
    if (seconds > 0 && seconds < 3600) return seconds;
  }
  return undefined;
}

export async function getJson<T>(
  url: string,
  init: { headers?: Record<string, string>; timeoutMs?: number; method?: string; body?: string } = {},
): Promise<T> {
  const res = await request(url, {
    ...init,
    headers: { Accept: "application/json", ...init.headers },
  });
  if (!res.ok) {
    let detail = "";
    try {
      const body = (await res.json()) as {
        message?: string;
        error?: { message?: string } | string;
      };
      detail =
        body.message ||
        (typeof body.error === "string" ? body.error : body.error?.message) ||
        "";
    } catch {
      // non-JSON error body — the status code is enough
    }
    throw new HttpError(
      `HTTP ${res.status}${detail ? ` — ${detail.slice(0, 140)}` : ""}`,
      res.status,
      retryAfterSeconds(res),
    );
  }
  return (await res.json()) as T;
}

export async function getText(
  url: string,
  init: { headers?: Record<string, string>; timeoutMs?: number } = {},
): Promise<string> {
  const res = await request(url, init);
  if (!res.ok) {
    throw new HttpError(`HTTP ${res.status}`, res.status, retryAfterSeconds(res));
  }
  return res.text();
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * One-at-a-time queue shared by every caller in this process. APIs with tight
 * per-IP limits (DEV, GitHub search) get hit in an orderly line instead of a
 * burst when several interests load at once.
 */
export function serialQueue(gapMs: number) {
  let tail: Promise<unknown> = Promise.resolve();
  return function enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = tail.then(task, task);
    tail = run.then(
      () => sleep(gapMs),
      () => sleep(gapMs),
    );
    return run;
  };
}

export function errorMessage(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
