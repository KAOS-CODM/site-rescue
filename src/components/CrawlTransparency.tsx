import { useState } from "react";
import { ChevronDown, Compass, ShieldQuestion, TriangleAlert } from "lucide-react";
import type { ScanResult } from "../lib/api";
import { humanize, urlText } from "../lib/findings";

interface Row {
  url: string;
  reason: string | null;
  detail: string | null;
}

function toRows(items: unknown[] | undefined): Row[] {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      const url = urlText(item);
      const rec =
        item && typeof item === "object"
          ? (item as Record<string, unknown>)
          : null;
      const reasonRaw = rec?.reason ?? rec?.cause ?? rec?.status ?? rec?.code;
      const detailRaw =
        rec?.detail ?? rec?.details ?? rec?.message ?? rec?.explanation;
      return {
        url: url ?? (rec ? JSON.stringify(rec) : String(item)),
        reason:
          reasonRaw === undefined || reasonRaw === null
            ? null
            : humanize(String(reasonRaw)),
        detail:
          typeof detailRaw === "string" && detailRaw.trim()
            ? detailRaw.trim()
            : null,
      };
    })
    .filter((r) => !!r.url);
}

function UrlList({ rows }: { rows: Row[] }) {
  return (
    <ul className="divide-y divide-line">
      {rows.map((row, i) => (
        <li key={`${row.url}-${i}`} className="px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
            <span className="min-w-0 font-mono text-[12.5px] break-all text-bone/90">
              {row.url}
            </span>
            {row.reason && (
              <span className="shrink-0 rounded border border-line px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                {row.reason}
              </span>
            )}
          </div>
          {row.detail && (
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
              {row.detail}
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}

function Panel({
  icon: Icon,
  title,
  count,
  description,
  rows,
  defaultOpen = false,
}: {
  icon: typeof Compass;
  title: string;
  count: number;
  description: string;
  rows: Row[];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = `crawl-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-ink">
      <h3 className="m-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center gap-3 bg-surface px-4 py-3.5 text-left transition-colors hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber sm:px-5"
        >
          <Icon className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            <span className="block text-[14px] font-medium text-bone">
              {title}
            </span>
            <span className="mt-0.5 block text-[12.5px] leading-snug text-muted">
              {description}
            </span>
          </span>
          <span className="shrink-0 font-mono text-[12px] text-amber">
            {count}
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </h3>
      {open && (
        <div id={id}>
          <UrlList rows={rows} />
        </div>
      )}
    </div>
  );
}

export default function CrawlTransparency({ result }: { result: ScanResult }) {
  const crawled = new Set(
    (result.pages ?? [])
      .map((p) => (typeof p.url === "string" ? p.url : null))
      .filter((u): u is string => !!u),
  );

  const skipped = toRows(result.skipped);
  const failures = toRows(result.crawlFailures);
  const discovered = toRows(result.discovered).filter(
    (row) =>
      !crawled.has(row.url) && !skipped.some((s) => s.url === row.url),
  );

  const total = skipped.length + failures.length + discovered.length;

  return (
    <section
      id="crawl-transparency"
      aria-labelledby="crawl-transparency-heading"
      className="scroll-mt-32"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="crawl-transparency-heading"
            className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-bone"
          >
            Crawl transparency
          </h2>
          <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
            Site Rescue honours robots.txt, stays inside the same origin and
            stops at the page limit the backend enforces. Everything the crawler
            saw but did not open is listed here, with the reason the scanner
            reported.
          </p>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          {total} URL{total === 1 ? "" : "s"} not crawled
        </p>
      </div>

      <div className="mt-5 space-y-3">
        {skipped.length > 0 && (
          <Panel
            icon={ShieldQuestion}
            title="Skipped by crawl rules"
            count={skipped.length}
            description="Excluded by robots.txt, the same-origin boundary, content type or the page limit — exactly as reported by the scanner."
            rows={skipped}
            defaultOpen
          />
        )}
        {discovered.length > 0 && (
          <Panel
            icon={Compass}
            title="Discovered but not crawled"
            count={discovered.length}
            description="Found in links during the crawl but never requested, because this scan reached its page limit first."
            rows={discovered}
          />
        )}
        {failures.length > 0 && (
          <Panel
            icon={TriangleAlert}
            title="Crawl failures"
            count={failures.length}
            description="URLs the scanner attempted to fetch but could not retrieve."
            rows={failures}
          />
        )}
        {total === 0 && (
          <p className="rounded-lg border border-line bg-surface px-4 py-4 text-[13.5px] text-muted">
            The scanner reported no skipped URLs, no crawl failures and no
            uncrawled discoveries for this scan.
          </p>
        )}
      </div>
    </section>
  );
}
