/**
 * Site Rescue API service layer.
 *
 * All network access to the existing backend lives here — UI components never
 * call fetch directly. The API origin is configurable without touching source:
 *   1. build-time env var  VITE_API_BASE_URL
 *   2. runtime meta tag    <meta name="site-rescue-api-base" content="...">
 *   3. runtime global      window.__SITE_RESCUE_API_BASE__
 *   4. fallback            https://site-rescue.onrender.com
 */

const FALLBACK_API_BASE = "/";

function readConfiguredBase(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> })
    .env;
  const fromEnv = env?.VITE_API_BASE_URL;
  if (fromEnv && fromEnv.trim()) return fromEnv.trim();

  if (typeof window !== "undefined") {
    const fromGlobal = (window as unknown as { __SITE_RESCUE_API_BASE__?: string })
      .__SITE_RESCUE_API_BASE__;
    if (fromGlobal && fromGlobal.trim()) return fromGlobal.trim();
  }

  if (typeof document !== "undefined") {
    const meta = document.querySelector<HTMLMetaElement>(
      'meta[name="site-rescue-api-base"]',
    );
    const fromMeta = meta?.content;
    if (fromMeta && fromMeta.trim()) return fromMeta.trim();
  }

  return FALLBACK_API_BASE;
}

export const API_BASE = readConfiguredBase().replace(/\/+$/, "");

export const endpoint = (path: string) =>
  `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;

/* ------------------------------------------------------------------ types */

export type UnknownRecord = Record<string, unknown>;

export interface ScanPage extends UnknownRecord {
  url?: string;
  status?: number;
  ttfbMs?: number;
}

export interface ScannerFinding extends UnknownRecord {
  id?: string;
  findingId?: string;
  severity?: string;
  url?: string;
}

export interface SkippedUrl extends UnknownRecord {
  url?: string;
  reason?: string;
  detail?: string;
}

export interface ScanProgress extends UnknownRecord {
  scanned?: number;
  discovered?: number;
  requested?: number;
  limit?: number;
  fetching?: string | null;
  pages?: ScanPage[];
}

export interface ScanResult extends UnknownRecord {
  url?: string;
  finalUrl?: string;
  status?: number;
  ttfbMs?: number;
  findings: ScannerFinding[];
  pages: ScanPage[];
  discovered?: unknown[];
  skipped?: SkippedUrl[];
  crawlFailures?: unknown[];
  limit?: number;
  unavailableChecks?: unknown[];
  partial?: boolean;
}

export type PlanPriority = "fix_now" | "fix_next" | "improve_later";

export interface PlanEntry extends UnknownRecord {
  findingId?: string;
  priority?: PlanPriority | string;
  problemTitle?: string;
  explanation?: string;
  whyItMatters?: string;
  developerTask?: string;
  acceptanceCriteria?: unknown[];
}

export interface RescuePlan {
  summary?: string;
  results: PlanEntry[];
}

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export const isAbort = (err: unknown) =>
  err instanceof DOMException
    ? err.name === "AbortError"
    : (err as { name?: string })?.name === "AbortError";

/* -------------------------------------------------------------- helpers */

function asRecord(value: unknown): UnknownRecord | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as UnknownRecord)
    : null;
}

function extractErrorMessage(payload: unknown): string | null {
  const rec = asRecord(payload);
  if (!rec) return null;
  const candidates = [rec.error, rec.message, rec.detail, rec.reason];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim();
    const nested = asRecord(c);
    if (nested && typeof nested.message === "string" && nested.message.trim()) {
      return nested.message.trim();
    }
  }
  return null;
}

function normalizeProgress(raw: UnknownRecord): ScanProgress {
  const { type: _type, ...rest } = raw;
  void _type;
  return rest as ScanProgress;
}

/** Keeps every field the scanner sent — unknown evidence is never discarded. */
function normalizeResult(raw: UnknownRecord): ScanResult {
  const { type: _type, ...rest } = raw;
  void _type;
  const r = rest as UnknownRecord;
  return {
    ...r,
    findings: Array.isArray(r.findings) ? (r.findings as ScannerFinding[]) : [],
    pages: Array.isArray(r.pages) ? (r.pages as ScanPage[]) : [],
    discovered: Array.isArray(r.discovered) ? (r.discovered as unknown[]) : [],
    skipped: Array.isArray(r.skipped) ? (r.skipped as SkippedUrl[]) : [],
    crawlFailures: Array.isArray(r.crawlFailures)
      ? (r.crawlFailures as unknown[])
      : [],
  } as ScanResult;
}

/* ----------------------------------------------------------- POST /api/scan */

export interface RunScanOptions {
  signal?: AbortSignal;
  onProgress?: (progress: ScanProgress) => void;
}

/**
 * POST /api/scan returns SSE-style data blocks over a POST request.
 * The body is consumed as a ReadableStream — never with response.json().
 * Both `data: {...}` blocks and bare NDJSON lines are tolerated.
 */
export async function runScan(
  url: string,
  options: RunScanOptions = {},
): Promise<ScanResult> {
  const { signal, onProgress } = options;

  let response: Response;
  try {
    response = await fetch(endpoint("/api/scan"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream, application/json",
      },
      body: JSON.stringify({ url }),
      signal,
    });
  } catch (err) {
    if (isAbort(err)) throw err;
    throw new ApiError(
      "Could not reach the Site Rescue scanner. Check your connection and try again.",
    );
  }

  const contentType = response.headers.get("content-type") ?? "";

  // Pre-stream JSON errors (validation, rate limiting) arrive as plain JSON.
  if (!response.body || contentType.includes("application/json")) {
    const text = await response.text();
    let payload: unknown = null;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
    const rec = asRecord(payload);
    if (rec && (rec.type === "result" || Array.isArray(rec.findings))) {
      return normalizeResult(
        (asRecord(rec.result) as UnknownRecord | null) ?? rec,
      );
    }
    throw new ApiError(
      extractErrorMessage(payload) ??
        (response.ok
          ? "The scanner returned a response the app could not read."
          : `The scanner rejected the request (HTTP ${response.status}).`),
      response.status,
    );
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    let payload: unknown = null;
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
    throw new ApiError(
      extractErrorMessage(payload) ??
        `The scanner rejected the request (HTTP ${response.status}).`,
      response.status,
    );
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let dataLines: string[] = [];
  let result: ScanResult | null = null;
  let streamError: string | null = null;

  const dispatch = (payload: string) => {
    const trimmed = payload.trim();
    if (!trimmed || trimmed === "[DONE]") return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      return; // malformed event — ignore and keep reading
    }
    const event = asRecord(parsed);
    if (!event) return;

    const type = typeof event.type === "string" ? event.type : null;

    if (type === "progress") {
      onProgress?.(normalizeProgress(event));
      return;
    }
    if (type === "result") {
      const inner = asRecord(event.result) ?? asRecord(event.data) ?? event;
      result = normalizeResult(inner);
      return;
    }
    if (type === "error") {
      streamError =
        extractErrorMessage(event) ?? "The scanner reported an error.";
      return;
    }
    if (!type) {
      if (Array.isArray(event.findings)) {
        result = normalizeResult(event);
      } else if (
        typeof event.scanned === "number" ||
        typeof event.discovered === "number" ||
        "fetching" in event
      ) {
        onProgress?.(normalizeProgress(event));
      }
    }
  };

  const flush = () => {
    if (!dataLines.length) return;
    const payload = dataLines.join("\n");
    dataLines = [];
    dispatch(payload);
  };

  const consumeLine = (line: string) => {
    const value = line.replace(/\s+$/, "");
    if (value === "") {
      flush();
      return;
    }
    if (value.startsWith(":")) return;
    if (value.startsWith("data:")) {
      dataLines.push(value.slice(5).replace(/^ /, ""));
      return;
    }
    if (/^(event|id|retry):/.test(value)) return;
    if (value.startsWith("{") || value.startsWith("[")) dispatch(value);
  };

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      buffer = buffer.replace(/\r\n/g, "\n");
      let newline = buffer.indexOf("\n");
      while (newline !== -1) {
        consumeLine(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
        newline = buffer.indexOf("\n");
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) consumeLine(buffer);
    flush();
  } catch (err) {
    if (isAbort(err)) throw err;
    if (!result) {
      throw new ApiError(
        "The connection to the scanner was interrupted before the scan finished.",
      );
    }
  } finally {
    try {
      reader.releaseLock();
    } catch {
      /* already released */
    }
  }

  if (result) return result;
  if (streamError) throw new ApiError(streamError);
  throw new ApiError(
    "The scan stream ended before a result was returned. Please try the scan again.",
  );
}

/* ----------------------------------------------------------- POST /api/plan */

export async function generatePlan(
  findings: ScannerFinding[],
  pages: ScanPage[],
  signal?: AbortSignal,
): Promise<RescuePlan> {
  let response: Response;
  try {
    response = await fetch(endpoint("/api/plan"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ findings, pages }),
      signal,
    });
  } catch (err) {
    if (isAbort(err)) throw err;
    throw new ApiError(
      "Could not reach the rescue plan service. Your scan results are still here — retry when ready.",
    );
  }

  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = null;
  }

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload) ??
        `The rescue plan service returned HTTP ${response.status}.`,
      response.status,
    );
  }

  const rec = asRecord(payload);
  if (!rec || !Array.isArray(rec.results)) {
    throw new ApiError(
      extractErrorMessage(payload) ??
        "The rescue plan response could not be read.",
    );
  }

  return {
    summary: typeof rec.summary === "string" ? rec.summary : undefined,
    results: (rec.results as unknown[]).filter(
      (r): r is PlanEntry => !!asRecord(r),
    ),
  };
}
