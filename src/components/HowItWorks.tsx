import { motion } from "framer-motion";
import { FileSearch, ListTree, Radar, Wrench } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: Radar,
    title: "Crawl",
    body: "You submit a public URL. The scanner reads robots.txt, stays inside the same origin and requests up to 10 HTML pages, recording status codes, TTFB and the full response headers for each one.",
    points: ["robots.txt honoured", "Same-origin only", "10-page limit"],
  },
  {
    n: "02",
    icon: FileSearch,
    title: "Detect",
    body: "Every page is parsed by the detector suite — indexing, availability, links, SEO, structure, performance and accessibility. Each hit is recorded with a stable finding ID and the raw evidence behind it.",
    points: ["Stable finding IDs", "Raw evidence kept", "Nothing inferred"],
  },
  {
    n: "03",
    icon: ListTree,
    title: "Prioritize",
    body: "Findings are ranked by severity and real-world impact, then grouped into Fix Now, Fix Next and Improve Later so the first thing you read is the thing that is costing you most.",
    points: ["Severity scored", "Three clear tiers", "Impact first"],
  },
  {
    n: "04",
    icon: Wrench,
    title: "Explain and repair",
    body: "The rescue plan writes each finding up in plain language — what it means, why it matters, the developer task and the acceptance criteria that prove it is actually fixed.",
    points: ["Plain-language write-up", "Developer task", "Acceptance criteria"],
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      data-jiro-section="how-it-works"
      data-jiro-label="How It Works"
      className="scroll-mt-20 border-b border-line"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber">
            How it works
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.1] text-bone">
            From a URL to a rescue plan, in four passes.
          </h2>
          <p className="mt-5 text-[16px] leading-relaxed text-muted">
            Site Rescue separates what the scanner measured from what the
            rescue plan recommends. You always see the raw observation next to
            the advice built on top of it.
          </p>
        </div>

        <ol className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
          {steps.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: "easeOut" }}
          reduceMotion="reduce"
              className="bg-ink p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] tracking-[0.16em] text-amber">
                  {s.n}
                </span>
                <span className="h-px flex-1 bg-line" aria-hidden="true" />
                <s.icon className="h-4 w-4 text-muted" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-bone">
                {s.title}
              </h3>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                {s.body}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {s.points.map((p) => (
                  <li
                    key={p}
                    className="rounded border border-line px-2 py-1 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted"
                  >
                    {p}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
