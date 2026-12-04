import { useReducedMotion, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CircleCheck,
  Globe,
  ListChecks,
  Radar,
  Wrench,
} from "lucide-react";
import ReportPreview from "./ReportPreview";

const steps = [
  { label: "Scan", icon: Radar, note: "Crawl up to 10 public pages" },
  { label: "Prioritize", icon: ListChecks, note: "Rank findings by real impact" },
  { label: "Fix", icon: Wrench, note: "Developer tasks, ready to ship" },
];

export default function Hero({
  onScan,
  serverError,
}: {
  onScan: (url: string) => void;
  serverError?: string | null;
}) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const value = url.trim();
    if (!value) {
      setError("Enter a website URL to scan.");
      return;
    }
    const normalized = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const parsed = new URL(normalized);
      if (!parsed.hostname.includes(".")) throw new Error("bad host");
    } catch {
      setError("That does not look like a public website URL.");
      return;
    }
    setError(null);
    onScan(normalized);
  };

  return (
    <section
      id="top"
      data-jiro-section="hero"
      data-jiro-label="Hero"
      className="relative overflow-hidden border-b border-line"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #f5f2ea 1px, transparent 1px), linear-gradient(to bottom, #f5f2ea 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pt-16 pb-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-12 lg:pt-24 lg:pb-28">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          reduceMotion="reduce"
          className="max-w-xl"
        >
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber">
            <span className="h-px w-8 bg-amber/60" aria-hidden="true" />
            Website diagnostics &amp; remediation
          </p>

          <h1 className="mt-6 font-display text-[clamp(2.6rem,6.4vw,4.4rem)] leading-[1.03] tracking-tight text-bone">
            Find what&apos;s broken.
            <br />
            <span className="text-amber">Fix what matters.</span>
          </h1>

          <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-muted">
            Your website might have problems hiding beneath the surface. Site
            Rescue crawls your website, uncovers issues and turns its findings
            into a prioritized rescue plan.
          </p>

          <form
            id="scan"
            onSubmit={submit}
            className="mt-9 scroll-mt-24"
            noValidate
          >
            <label
              htmlFor="scan-url"
              className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted"
            >
              Website URL
            </label>
            <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Globe
                  className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  id="scan-url"
                  name="url"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="https://yourwebsite.com"
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "scan-url-error" : "scan-url-help"}
                  className="w-full rounded-md border border-line bg-surface py-3.5 pr-2 sm:pr-4 pl-6 sm:pl-8 font-mono text-[15px] text-bone placeholder:text-muted/70 focus:border-amber/70 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-amber px-6 py-3.5 text-[15px] font-semibold text-ink transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
              >
                Scan website
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {error ? (
              <p
                id="scan-url-error"
                className="mt-3 flex items-center gap-2 text-[13px] text-amber"
              >
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {error}
              </p>
            ) : (
              <p id="scan-url-help" className="mt-3 text-[13px] text-muted">
                Enter a public website URL. Site Rescue checks up to 10 pages.
              </p>
            )}

            {serverError && !error && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-md border border-amber/40 bg-surface px-4 py-3"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-amber">
                    Scan failed
                  </p>
                  <p className="mt-1 text-[13.5px] leading-relaxed text-bone/90">
                    {serverError}
                  </p>
                </div>
              </div>
            )}
          </form>

          <ol className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-stretch">
            {steps.map((step, i) => (
              <li key={step.label} className="flex flex-1 items-center gap-3">
                <div className="flex-1 rounded-md border border-line bg-surface/60 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <step.icon
                      className="h-4 w-4 text-amber"
                      aria-hidden="true"
                    />
                    <span className="text-sm font-semibold text-bone">
                      {step.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] leading-snug text-muted">
                    {step.note}
                  </p>
                </div>
                {i < steps.length - 1 && (
                  <ArrowRight
                    className="hidden h-4 w-4 shrink-0 text-line sm:block"
                    aria-hidden="true"
                  />
                )}
              </li>
            ))}
          </ol>

          <p className="mt-6 flex items-center gap-2 text-[13px] text-muted">
            <CircleCheck className="h-4 w-4 text-amber/80" aria-hidden="true" />
            robots.txt honoured · same-origin crawling · no login required
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: "easeOut" }}
          reduceMotion="reduce"
          className="lg:pt-10"
        >
          <ReportPreview />
        </motion.div>
      </div>
    </section>
  );
}
