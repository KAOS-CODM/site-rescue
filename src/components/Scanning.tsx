import { Loader2, Radar, X } from "lucide-react";
import type { ScanPage, ScanProgress } from "../lib/api";
import { hostOf } from "../lib/findings";

function StatCell({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  const shown =
    value === null || value === undefined || value === "" ? null : String(value);
  return (
    <div className="bg-ink px-4 py-3.5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <p
        className={`mt-1.5 font-mono text-[15px] ${shown ? "text-bone" : "text-muted/70"}`}
      >
        {shown ?? "not reported"}
      </p>
    </div>
  );
}

function statusTone(status?: number) {
  if (status === undefined) return "text-muted";
  if (status >= 500) return "text-amber";
  if (status >= 400) return "text-gold";
  if (status >= 300) return "text-muted";
  return "text-bone";
}

export default function Scanning({
  target,
  progress,
  onCancel,
}: {
  target: string;
  progress: ScanProgress | null;
  onCancel: () => void;
}) {
  const host = hostOf(target) || target;
  const pages: ScanPage[] = Array.isArray(progress?.pages) ? progress!.pages! : [];
  const scanned =
    typeof progress?.scanned === "number" ? progress.scanned : undefined;
  const limit = typeof progress?.limit === "number" ? progress.limit : undefined;
  const hasRatio =
    typeof scanned === "number" && typeof limit === "number" && limit > 0;
  const ratio = hasRatio ? Math.min(1, scanned! / limit!) : 0;
  const fetching =
    typeof progress?.fetching === "string" && progress.fetching
      ? progress.fetching
      : null;

  return (
    <section
      data-jiro-section="scanning"
      data-jiro-label="Scanning State"
      className="min-h-[50vh] sm:min-h-[40vh] border-b border-line"
    >
      <div className="mx-auto max-w-4xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber">
              <Radar className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
              Scan in progress
            </p>
            <h1 className="mt-4 font-display text-[clamp(2rem,5vw,3.25rem)] leading-[1.05] text-bone">
              Crawling {host}
            </h1>
            <p className="mt-3 truncate font-mono text-[13px] text-muted">
              {target}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-muted transition-colors hover:border-amber/60 hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Cancel scan
          </button>
        </div>

        <div className="mt-10 overflow-hidden rounded-lg border border-line">
          <div className="relative h-1 overflow-hidden bg-surface-2">
            {hasRatio ? (
              <div
                className="h-full bg-amber transition-[width] duration-500 ease-out"
                style={{ width: `${Math.max(4, ratio * 100)}%` }}
              />
            ) : (
              <div className="scan-sweep h-full w-1/4" />
            )}
          </div>

          <div
            className="grid grid-cols-2 gap-px bg-line sm:grid-cols-4"
            role="status"
            aria-live="polite"
          >
            <StatCell label="Pages scanned" value={scanned} />
            <StatCell label="Requested" value={progress?.requested} />
            <StatCell label="URLs discovered" value={progress?.discovered} />
            <StatCell label="Page limit" value={limit} />
          </div>

          <div className="border-t border-line bg-surface px-4 py-3.5">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Currently fetching
            </p>
            <p className="mt-1.5 flex items-center gap-2 font-mono text-[13px] break-all text-bone">
              <Loader2
                className="h-3.5 w-3.5 shrink-0 animate-spin text-amber"
                aria-hidden="true"
              />
              {fetching ?? "Waiting for the scanner to report the next URL…"}
            </p>
          </div>
        </div>

        {pages.length > 0 && (
          <div className="mt-8 overflow-hidden rounded-lg border border-line">
            <h2 className="border-b border-line bg-surface-2 px-4 py-3 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">
              Page ledger · reported by the scanner
            </h2>
            <ul className="divide-y divide-line">
              {pages.map((page, i) => (
                <li
                  key={`${page.url ?? i}-${i}`}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                >
                  <span className="min-w-0 truncate font-mono text-[12.5px] text-bone/90">
                    {page.url ?? "—"}
                  </span>
                  <span className="flex shrink-0 items-center gap-4 font-mono text-[11.5px]">
                    <span className={statusTone(page.status)}>
                      {typeof page.status === "number" ? page.status : "—"}
                    </span>
                    <span className="text-muted">
                      {typeof page.ttfbMs === "number"
                        ? `${Math.round(page.ttfbMs)} ms`
                        : "—"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="mt-6 text-[13px] leading-relaxed text-muted">
          Every number above is reported live by the scanner as it crawls.
          Nothing here is estimated. Crawling honours robots.txt, stays
          same-origin and stops at the page limit the backend enforces.
        </p>
      </div>
    </section>
  );
}
