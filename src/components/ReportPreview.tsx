import { ChevronDown, ShieldAlert, Sparkles } from "lucide-react";
import { sampleScan } from "../data/sampleScan";

// Illustrative sample report — demo data, not a live scan result.
// Keep sample data isolated from actual application state.
const demoHost = "northwind-supply.com (illustrative)";

const summary = [
  { label: "HTTP", value: `${sampleScan.httpStatus} ${sampleScan.httpStatusText}` },
  { label: "TTFB", value: `${sampleScan.ttfbMs} ms` },
  { label: "Pages", value: `${sampleScan.pagesScanned} / ${sampleScan.pageLimit}` },
  { label: "Findings", value: String(sampleScan.findings.length) },
];

const rows = [
  { id: "SR-INDEX-001", title: "Homepage is served with a noindex directive", tag: "FIX NOW", tone: "now" },
  { id: "SR-AVAIL-002", title: "Quote request page returns HTTP 500", tag: "FIX NOW", tone: "now" },
  { id: "SR-PERF-011", title: "Hero image ships at 2.4 MB and blocks LCP", tag: "FIX NEXT", tone: "next" },
  { id: "SR-A11Y-019", title: "Twelve images are missing alt text", tag: "IMPROVE LATER", tone: "later" },
];

const toneClass: Record<string, string> = {
  now: "border-amber/50 text-amber",
  next: "border-gold/35 text-gold",
  later: "border-line text-muted",
};

export default function ReportPreview() {
  return (
    <figure className="overflow-hidden rounded-lg border border-line bg-surface">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-amber" aria-hidden="true" />
          <span className="font-mono text-[12px] text-bone">
            {demoHost}
          </span>
        </div>
        <span className="rounded border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
          Illustrative sample report
        </span>
      </figcaption>

      <div className="grid grid-cols-2 gap-px border-b border-line bg-line sm:grid-cols-4">
        {summary.map((s) => (
          <div key={s.label} className="bg-surface px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              {s.label}
            </p>
            <p className="mt-1 font-mono text-[13px] text-bone">{s.value}</p>
          </div>
        ))}
      </div>

      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.id} className="flex items-start gap-3 px-4 py-3.5">
            <span
              className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9.5px] tracking-[0.12em] ${toneClass[r.tone]}`}
            >
              {r.tag}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] text-bone">{r.title}</p>
              <p className="mt-0.5 font-mono text-[11px] text-muted">{r.id}</p>
            </div>
            <ChevronDown
              className="mt-1 h-3.5 w-3.5 shrink-0 text-muted"
              aria-hidden="true"
            />
          </li>
        ))}
      </ul>

      <div className="space-y-3 border-t border-line bg-surface-2 px-4 py-4">
        <div>
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            <ShieldAlert className="h-3 w-3" aria-hidden="true" />
            Scanner observed
          </p>
          <p className="mt-1.5 font-mono text-[11.5px] leading-relaxed text-bone/85">
            x-robots-tag: noindex, nofollow
          </p>
        </div>
        <div className="border-l-2 border-amber/60 pl-3">
          <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-amber">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Rescue plan
          </p>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-bone/85">
            Remove the production noindex header and meta tag, and gate the
            staging-only middleware behind an environment check.
          </p>
        </div>
      </div>
    </figure>
  );
}
