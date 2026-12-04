import { motion } from "framer-motion";
import {
  Accessibility,
  Code2,
  Gauge,
  Heading,
  Link2,
  Search,
  ServerCrash,
  ShieldCheck,
} from "lucide-react";

const groups = [
  {
    icon: ServerCrash,
    title: "Availability",
    items: [
      "HTTP status codes per page",
      "5xx and timeout responses",
      "Time to first byte",
      "Redirect chains and loops",
    ],
  },
  {
    icon: Search,
    title: "Indexing & SEO",
    items: [
      "noindex headers and meta directives",
      "robots.txt and crawl directives",
      "Titles and meta descriptions",
      "Canonical tags and duplicates",
    ],
  },
  {
    icon: Link2,
    title: "Links",
    items: [
      "Internal links returning 404",
      "Site-wide broken link patterns",
      "Empty and placeholder hrefs",
      "Orphaned discovered URLs",
    ],
  },
  {
    icon: Gauge,
    title: "Performance",
    items: [
      "Oversized and unoptimised images",
      "LCP candidate weight",
      "Missing cache headers",
      "Render-blocking assets",
    ],
  },
  {
    icon: Heading,
    title: "Structure",
    items: [
      "Heading outline and duplicate H1s",
      "Landmark elements",
      "Skipped heading levels",
      "Document language declaration",
    ],
  },
  {
    icon: Accessibility,
    title: "Accessibility",
    items: [
      "Images without alt attributes",
      "Links without discernible text",
      "Form controls without labels",
      "Contrast on text elements",
    ],
  },
  {
    icon: Code2,
    title: "Structured data",
    items: [
      "JSON-LD, microdata and RDFa presence",
      "Schema type coverage",
      "Required property gaps",
      "Markup that contradicts the page",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Delivery & headers",
    items: [
      "HTTPS and mixed content",
      "Security response headers",
      "Content-Type correctness",
      "Compression on text responses",
    ],
  },
];

export default function WhatWeCheck() {
  return (
    <section
      id="what-we-check"
      data-jiro-section="what-we-check"
      data-jiro-label="What We Check"
      className="scroll-mt-20 border-b border-line bg-surface/30"
    >
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-amber">
              What we check
            </p>
            <h2 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] leading-[1.1] text-bone">
              Eight detector families, one report.
            </h2>
          </div>
          <p className="max-w-sm text-[14.5px] leading-relaxed text-muted">
            Every detector records what it saw and where it saw it. If a check
            cannot run on a page, the report says so rather than guessing.
          </p>
        </div>

        <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
          {groups.map((g, i) => (
            <motion.li
              key={g.title}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.35, delay: (i % 4) * 0.05 }}
              className="bg-ink p-6"
            >
              <g.icon className="h-5 w-5 text-amber" aria-hidden="true" />
              <h3 className="mt-4 text-[15px] font-semibold tracking-tight text-bone">
                {g.title}
              </h3>
              <ul className="mt-3 space-y-2">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2 text-[13.5px] leading-snug text-muted"
                  >
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-muted/60" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
