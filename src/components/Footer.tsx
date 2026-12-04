import { LifeBuoy } from "lucide-react";

export default function Footer({
  onNavigate,
}: {
  onNavigate: (hash?: string) => void;
}) {
  return (
    <footer
      data-jiro-section="footer"
      data-jiro-label="Footer"
      className="border-t border-line bg-ink"
    >
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-amber/40 bg-amber/10">
                <LifeBuoy className="h-4 w-4 text-amber" aria-hidden="true" />
              </span>
              <span className="text-sm font-semibold text-bone">Site Rescue</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Crawl, audit and repair. Site Rescue turns website diagnostics into
              a prioritized rescue plan your developers can act on.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-col gap-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Product
            </h2>
            <a
              href="#how-it-works"
              onClick={() => onNavigate("how-it-works")}
              className="text-sm text-bone/80 transition-colors hover:text-amber"
            >
              How it works
            </a>
            <a
              href="#what-we-check"
              onClick={() => onNavigate("what-we-check")}
              className="text-sm text-bone/80 transition-colors hover:text-amber"
            >
              What we check
            </a>
            <a
              href="#faq"
              onClick={() => onNavigate("faq")}
              className="text-sm text-bone/80 transition-colors hover:text-amber"
            >
              FAQ
            </a>
            <a
              href="#scan"
              onClick={() => onNavigate("scan")}
              className="text-sm text-bone/80 transition-colors hover:text-amber"
            >
              Start a scan
            </a>
          </nav>

          <div className="max-w-xs">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Crawl policy
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>robots.txt is always honoured.</li>
              <li>Crawling stays same-origin.</li>
              <li>Up to 10 pages per scan.</li>
              <li>Public pages only — no login required or used.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Site Rescue</p>
          <p>Scan → Prioritize → Fix</p>
        </div>
      </div>
    </footer>
  );
}
