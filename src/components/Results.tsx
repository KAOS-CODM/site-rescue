import { motion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Plus,
  RefreshCw,
  RotateCw,
  Sparkles,
} from "lucide-react";
import FindingCard from "./FindingCard";
import CrawlTransparency from "./CrawlTransparency";
import CopyButton from "./CopyButton";
import type { PlanEntry, RescuePlan, ScanResult, ScannerFinding } from "../lib/api";
import type { PlanStatus } from "../App";
import {
  PRIORITY_META,
  PRIORITY_ORDER,
  getFindingId,
  hostOf,
  normalizePriority,
} from "../lib/findings";

interface Item {
  id: string;
  finding?: ScannerFinding;
  entry?: PlanEntry;
}

const groupTone: Record<string, string> = {
  now: "border-amber/60 bg-amber/10 text-amber",
  next: "border-gold/40 text-gold",
  later: "border-line text-muted",
};

function SummaryCell({
  label,
  value,
  tone = "text-bone",
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className="bg-ink px-4 py-3.5 sm:px-5">
      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {label}
      </p>
      <p className={`mt-1.5 font-mono text-[17px] ${tone}`}>{value}</p>
    </div>
  );
}

function Group({
  label,
  blurb,
  tone,
  items,
}: {
  label: string;
  blurb: string;
  tone: string;
  items: Item[];
}) {
  const id = `group-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={`${id}-heading`} className="scroll-mt-32" id={id}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
        <h3
          id={`${id}-heading`}
          className={`rounded border px-2 py-1 font-mono text-[11px] tracking-[0.16em] ${groupTone[tone]}`}
        >
          {label}
        </h3>
        <p className="min-w-0 flex-1 text-[13px] text-muted">{blurb}</p>
        <span className="font-mono text-[12px] text-muted">
          {items.length} finding{items.length === 1 ? "" : "s"}
        </span>
      </div>
      {items.length > 0 ? (
        <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line">
          {items.map((item, i) => (
            <FindingCard
              key={`${item.id}-${i}`}
              id={item.id}
              finding={item.finding}
              entry={item.entry}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-lg border border-line bg-surface px-4 py-4 text-[13.5px] text-muted">
          Nothing in this tier for this scan.
        </p>
      )}
    </section>
  );
}

export default function Results({
  result,
  plan,
  planStatus,
  planError,
  onRetryPlan,
  onRescan,
  onNewScan,
}: {
  result: ScanResult;
  plan: RescuePlan | null;
  planStatus: PlanStatus;
  planError: string | null;
  onRetryPlan: () => void;
  onRescan: () => void;
  onNewScan: () => void;
}) {
  const finalUrl = result.finalUrl ?? result.url ?? "";
  const host = hostOf(finalUrl) || finalUrl || "this website";

  const findings = result.findings ?? [];
  const indexed = findings.map((finding, i) => ({
    id: getFindingId(finding, `finding-${i + 1}`),
    finding,
  }));
  const byId = new Map(indexed.map((x) => [x.id, x.finding]));

  const used = new Set<string>();
  const groups = PRIORITY_ORDER.map((priority) => {
    const items: Item[] = (plan?.results ?? [])
      .filter((entry) => normalizePriority(entry.priority) === priority)
      .map((entry) => {
        const id = entry.findingId != null ? String(entry.findingId) : "";
        if (id) used.add(id);
        return { id: id || "unmatched", finding: byId.get(id), entry };
      });
    return { priority, items };
  });

  const untriaged: Item[] = indexed
    .filter((x) => !used.has(x.id))
    .map((x) => ({ id: x.id, finding: x.finding }));

  const statusValue =
    typeof result.status === "number" ? String(result.status) : "not reported";
  const statusTone =
    typeof result.status === "number" && result.status >= 400
      ? "text-amber"
      : "text-bone";
  const ttfb =
    typeof result.ttfbMs === "number"
      ? `${Math.round(result.ttfbMs)} ms`
      : "not reported";
  const pagesScanned = (result.pages ?? []).length;
  const limit = typeof result.limit === "number" ? result.limit : null;

  const unavailable = Array.isArray(result.unavailableChecks)
    ? result.unavailableChecks
    : [];

  return (
    <section
      data-jiro-section="results"
      data-jiro-label="Scan Results"
      className="border-b border-line"
    >
      {/* workspace header ------------------------------------------------ */}
      <div className="sticky top-16 z-40 border-b border-line bg-ink/95 backdrop-blur-[2px]">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:px-8 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-[clamp(1.5rem,3.5vw,2.25rem)] leading-tight text-bone">
                {host}
              </h1>
              <span
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                  result.partial
                    ? "border-gold/40 text-gold"
                    : "border-amber/50 text-amber"
                }`}
              >
                {result.partial ? (
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                )}
                {result.partial ? "Partial scan" : "Scan complete"}
              </span>
            </div>
            {finalUrl && (
              <p className="mt-1 truncate font-mono text-[12px] text-muted">
                {finalUrl}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onRescan}
              className="inline-flex items-center gap-2 rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-bone transition-colors hover:border-amber/60 hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Rescan this site
            </button>
            <button
              type="button"
              onClick={onNewScan}
              className="inline-flex items-center gap-2 rounded-md bg-amber px-3.5 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              New scan
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-12 px-5 py-10 sm:px-8 lg:py-14">
        {/* summary ------------------------------------------------------ */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          reduceMotion="reduce"
          className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4"
        >
          <SummaryCell
            label="HTTP status"
            value={statusValue}
            tone={statusTone}
          />
          <SummaryCell label="TTFB" value={ttfb} />
          <SummaryCell
            label="Pages scanned"
            value={limit ? `${pagesScanned} / ${limit}` : String(pagesScanned)}
          />
          <SummaryCell label="Findings" value={String(findings.length)} />
        </motion.div>

        {result.partial && (
          <p className="flex items-start gap-2 rounded-lg border border-gold/30 bg-surface px-4 py-3 text-[13.5px] leading-relaxed text-gold">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            The scanner reported this result as partial — some checks or pages
            did not complete. Everything below is what the scanner did return.
          </p>
        )}

        {/* rescue plan summary ----------------------------------------- */}
        <section
          aria-labelledby="rescue-plan-heading"
          className="scroll-mt-32 border-l-2 border-amber/60 pl-4 sm:pl-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2
              id="rescue-plan-heading"
              className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-amber"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Rescue plan · AI generated
            </h2>
            {planStatus !== "loading" && (
              <button
                type="button"
                onClick={onRetryPlan}
                className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted transition-colors hover:border-amber/60 hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {planStatus === "error" ? "Retry plan" : "Regenerate plan"}
              </button>
            )}
          </div>

          <div className="mt-3" role="status" aria-live="polite">
            {planStatus === "loading" && (
              <p className="flex items-center gap-2 text-[14.5px] text-muted">
                <Loader2
                  className="h-4 w-4 animate-spin text-amber"
                  aria-hidden="true"
                />
                Generating prioritized recommendations from the scanner
                findings. The raw findings below are already complete.
              </p>
            )}
            {planStatus === "error" && (
              <div className="rounded-md border border-amber/40 bg-surface px-4 py-3">
                <p className="text-[14px] leading-relaxed text-bone/90">
                  {planError}
                </p>
                <p className="mt-2 text-[13px] text-muted">
                  Your scan results are intact — retrying the plan does not
                  rescan the website.
                </p>
              </div>
            )}
            {planStatus === "ready" && (
              <>
                {plan?.summary ? (
                  <div className="flex items-start gap-3">
                    <p className="max-w-full sm:max-w-2xl text-[15.5px] leading-relaxed text-bone/90">
                      {plan.summary}
                    </p>
                    <CopyButton value={plan.summary} label="Copy" />
                  </div>
                ) : (
                  <p className="text-[14.5px] text-muted">
                    The plan service returned prioritized entries without a
                    written summary.
                  </p>
                )}
              </>
            )}
            {planStatus === "idle" && (
              <p className="text-[14.5px] text-muted">
                No rescue plan has been requested for this scan yet.
              </p>
            )}
          </div>
        </section>

        {/* findings ------------------------------------------------------ */}
        <section aria-labelledby="findings-heading" className="scroll-mt-32">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="findings-heading"
                className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-bone"
              >
                Findings
              </h2>
              <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
                Every entry pairs what the scanner measured with the rescue plan
                written on top of it. Scanner observations are never rewritten.
              </p>
            </div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              {findings.length} total
            </p>
          </div>

          <div className="mt-6 space-y-10">
            {groups.map((group) => (
              <Group
                key={group.priority}
                label={PRIORITY_META[group.priority].label}
                blurb={PRIORITY_META[group.priority].blurb}
                tone={PRIORITY_META[group.priority].tone}
                items={group.items}
              />
            ))}

            {untriaged.length > 0 && (
              <section
                aria-labelledby="untriaged-heading"
                className="scroll-mt-32"
              >
                <div className="flex flex-wrap items-center gap-3 border-b border-line pb-3">
                  <h3
                    id="untriaged-heading"
                    className="rounded border border-line px-2 py-1 font-mono text-[11px] tracking-[0.16em] text-bone/80"
                  >
                    NOT PRIORITIZED
                  </h3>
                  <p className="min-w-0 flex-1 text-[13px] text-muted">
                    Scanner findings with no matching rescue plan entry. Their
                    evidence is shown exactly as returned.
                  </p>
                  <span className="font-mono text-[12px] text-muted">
                    {untriaged.length} finding
                    {untriaged.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-3 divide-y divide-line overflow-hidden rounded-lg border border-line">
                  {untriaged.map((item, i) => (
                    <FindingCard
                      key={`${item.id}-untriaged-${i}`}
                      id={item.id}
                      finding={item.finding}
                    />
                  ))}
                </ul>
              </section>
            )}

            {findings.length === 0 && (
              <p className="rounded-lg border border-line bg-surface px-4 py-5 text-[14px] text-muted">
                The scanner returned no findings for the pages it crawled.
              </p>
            )}
          </div>
        </section>

        {/* crawl transparency ------------------------------------------- */}
        <CrawlTransparency result={result} />

        {/* page ledger --------------------------------------------------- */}
        {pagesScanned > 0 && (
          <section aria-labelledby="pages-heading" className="scroll-mt-32">
            <h2
              id="pages-heading"
              className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-bone"
            >
              Pages crawled
            </h2>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
              The page ledger exactly as the scanner reported it.
            </p>
            <div className="mt-5 overflow-hidden rounded-lg border border-line">
              <ul className="divide-y divide-line">
                {(result.pages ?? []).map((page, i) => (
                  <li
                    key={`${page.url ?? i}-${i}`}
                    className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-5"
                  >
                    <span className="min-w-0 font-mono text-[12.5px] break-all text-bone/90">
                      {page.url ?? "—"}
                    </span>
                    <span className="flex shrink-0 items-center gap-5 font-mono text-[11.5px]">
                      <span
                        className={
                          typeof page.status === "number" && page.status >= 400
                            ? "text-amber"
                            : "text-bone/80"
                        }
                      >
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
          </section>
        )}

        {/* unavailable checks -------------------------------------------- */}
        {unavailable.length > 0 && (
          <section aria-labelledby="unavailable-heading" className="scroll-mt-32">
            <h2
              id="unavailable-heading"
              className="font-display text-[clamp(1.4rem,2.6vw,1.75rem)] leading-tight text-bone"
            >
              Checks that could not run
            </h2>
            <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-muted">
              The scanner reported these checks as unavailable for this scan.
              They are listed rather than guessed at.
            </p>
            <ul className="mt-4 divide-y divide-line overflow-hidden rounded-lg border border-line">
              {unavailable.map((check, i) => (
                <li
                  key={i}
                  className="bg-ink px-4 py-3 font-mono text-[12.5px] break-words text-bone/85 sm:px-5"
                >
                  {typeof check === "string" ? check : JSON.stringify(check)}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* next scan ------------------------------------------------------ */}
        <div className="flex flex-col gap-3 rounded-lg border border-line bg-surface px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14.5px] text-bone/90">
            Fixed something, or want to check a different website?
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onRescan}
              className="inline-flex items-center gap-2 rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-bone transition-colors hover:border-amber/60 hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Rescan {host}
            </button>
            <button
              type="button"
              onClick={onNewScan}
              className="inline-flex items-center gap-2 rounded-md bg-amber px-3.5 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Scan a new website
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
