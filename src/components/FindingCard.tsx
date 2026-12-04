import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Braces,
  ChevronDown,
  ClipboardCheck,
  Link as LinkIcon,
  ScanLine,
  Sparkles,
  Terminal,
} from "lucide-react";
import CopyButton from "./CopyButton";
import type { PlanEntry, ScannerFinding } from "../lib/api";
import {
  findingMarkdown,
  getAcceptanceCriteria,
  getCategory,
  getEvidenceRows,
  getFindingUrl,
  getObserved,
  getSeverity,
  getTitle,
} from "../lib/findings";

const severityTone = (severity: string | null) => {
  const s = (severity ?? "").toLowerCase();
  if (s.includes("crit") || s.includes("blocker"))
    return "border-amber/60 bg-amber/10 text-amber";
  if (s.includes("high") || s.includes("serious"))
    return "border-amber/40 text-amber";
  if (s.includes("med") || s.includes("mod")) return "border-gold/35 text-gold";
  return "border-line text-muted";
};

export default function FindingCard({
  id,
  finding,
  entry,
}: {
  id: string;
  finding?: ScannerFinding;
  entry?: PlanEntry;
}) {
  const [open, setOpen] = useState(false);
  const [rawOpen, setRawOpen] = useState(false);

  const title = getTitle(finding, entry, id);
  const severity = getSeverity(finding);
  const category = getCategory(finding);
  const url = getFindingUrl(finding);
  const observed = getObserved(finding);
  const evidence = getEvidenceRows(finding);
  const criteria = getAcceptanceCriteria(entry);
  const explanation =
    typeof entry?.explanation === "string" ? entry.explanation : null;
  const whyItMatters =
    typeof entry?.whyItMatters === "string" ? entry.whyItMatters : null;
  const devTask =
    typeof entry?.developerTask === "string" ? entry.developerTask : null;
  const rawJson = finding ? JSON.stringify(finding, null, 2) : null;
  const panelId = `finding-panel-${id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

  return (
    <li className="bg-ink">
      <h4 className="m-0">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex w-full items-start gap-3 px-4 py-4 text-left transition-colors hover:bg-surface/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber sm:px-6"
        >
          <span
            className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] ${severityTone(severity)}`}
          >
            {severity ?? "unrated"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] leading-snug font-medium text-bone">
              {title}
            </span>
            <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-muted">
              <span>{id}</span>
              {category && <span>· {category}</span>}
              {url && <span className="break-all font-mono text-[11px] text-muted">· {url}</span>}
            </span>
          </span>
          <ChevronDown
            className={`mt-1 h-4 w-4 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      </h4>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-line px-4 pt-5 pb-6 sm:px-6">
              {/* scanner observation ------------------------------------ */}
              <div className="rounded-md border border-line bg-surface">
                <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-bone/70">
                    <ScanLine className="h-3.5 w-3.5" aria-hidden="true" />
                    Scanner observed
                  </p>
                  <span className="font-mono text-[10px] tracking-[0.1em] text-muted">
                    measured
                  </span>
                </div>
                <div className="space-y-3 px-4 py-3.5">
                  <p className="font-mono text-[12.5px] leading-relaxed break-words text-bone/90">
                    {observed ??
                      "The scanner did not return a text observation for this finding. The raw evidence below is unmodified."}
                  </p>
                  {url && (
                    <div className="flex items-start gap-2 border-t border-line pt-3">
                      <LinkIcon
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted"
                        aria-hidden="true"
                      />
                      <span className="min-w-0 flex-1 font-mono text-[12px] break-all text-bone/80">
                        {url}
                      </span>
                      <CopyButton value={url} label="Copy URL" />
                    </div>
                  )}
                </div>
              </div>

              {/* AI rescue plan ----------------------------------------- */}
              {(explanation || whyItMatters || devTask || criteria.length) && (
                <div className="border-l-2 border-amber/60 pl-4">
                  <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-amber">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Rescue plan · AI generated
                  </p>

                  {explanation && (
                    <div className="mt-3">
                      <h5 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                        Explanation
                      </h5>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-bone/90">
                        {explanation}
                      </p>
                    </div>
                  )}

                  {whyItMatters && (
                    <div className="mt-4">
                      <h5 className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">
                        Why it matters
                      </h5>
                      <p className="mt-1.5 text-[14.5px] leading-relaxed text-bone/90">
                        {whyItMatters}
                      </p>
                    </div>
                  )}

                  {devTask && (
                    <div className="mt-4 overflow-hidden rounded-md border border-line bg-surface-2">
                      <div className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-2.5">
                        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/80">
                          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                          Developer task
                        </p>
                        <CopyButton value={devTask} label="Copy task" />
                      </div>
                      <p className="px-3.5 py-3 font-mono text-[12.5px] leading-relaxed whitespace-pre-wrap text-bone/90">
                        {devTask}
                      </p>
                    </div>
                  )}

                  {criteria.length > 0 && (
                    <div className="mt-4 overflow-hidden rounded-md border border-line">
                      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface-2 px-3.5 py-2.5">
                        <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-bone/80">
                          <ClipboardCheck
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Acceptance criteria
                        </p>
                        <CopyButton
                          value={criteria.map((c) => `- [ ] ${c}`).join("\n")}
                          label="Copy all"
                        />
                      </div>
                      <ul className="divide-y divide-line">
                        {criteria.map((c, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-3 px-3.5 py-2.5"
                          >
                            <span
                              className="mt-[3px] h-3.5 w-3.5 shrink-0 rounded-[3px] border border-muted/60"
                              aria-hidden="true"
                            />
                            <span className="text-[13.5px] leading-relaxed text-bone/85">
                              {c}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* technical evidence ------------------------------------- */}
              {evidence.length > 0 && (
                <div className="overflow-hidden rounded-md border border-line">
                  <h5 className="border-b border-line bg-surface px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                    Technical evidence
                  </h5>
                  <dl className="divide-y divide-line">
                    {evidence.map((row, i) => (
                      <div
                        key={`${row.label}-${i}`}
                        className="flex flex-col gap-1 px-4 py-2.5 sm:flex-row sm:gap-6"
                      >
                        <dt className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted sm:w-48 sm:shrink-0">
                          {row.label}
                        </dt>
                        <dd className="min-w-0 font-mono text-[12.5px] break-words text-bone/90">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {/* raw JSON ----------------------------------------------- */}
              {rawJson && (
                <div className="overflow-hidden rounded-md border border-line">
                  <div className="flex items-center justify-between gap-3 bg-surface px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => setRawOpen((v) => !v)}
                      aria-expanded={rawOpen}
                      className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted transition-colors hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
                    >
                      <Braces className="h-3.5 w-3.5" aria-hidden="true" />
                      Raw scanner JSON
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform ${rawOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    <CopyButton value={rawJson} label="Copy JSON" />
                  </div>
                  {rawOpen && (
                    <pre className="max-h-80 overflow-auto border-t border-line bg-ink px-4 py-3 font-mono text-[11.5px] leading-relaxed text-bone/80">
                      {rawJson}
                    </pre>
                  )}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <CopyButton
                  value={findingMarkdown(id, finding, entry)}
                  label="Copy full finding"
                />
                {!entry && (
                  <p className="text-[12.5px] text-muted">
                    No rescue plan entry was returned for this finding — the
                    scanner evidence above is shown unchanged.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
