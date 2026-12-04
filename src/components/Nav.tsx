import { LifeBuoy, RotateCcw } from "lucide-react";

const links = [
  { label: "How it works", hash: "how-it-works" },
  { label: "What we check", hash: "what-we-check" },
  { label: "FAQ", hash: "faq" },
];

export default function Nav({
  onNavigate,
  onNewScan,
  showNewScan,
}: {
  onNavigate: (hash?: string) => void;
  onNewScan: () => void;
  showNewScan: boolean;
}) {
  return (
    <header
      data-jiro-section="nav"
      data-jiro-label="Navigation"
      className="sticky top-0 z-50 border-b border-line/80 bg-ink/90 backdrop-blur-[2px]"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a
          href="#top"
          onClick={() => onNavigate()}
          className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-amber/40 bg-amber/10">
            <LifeBuoy className="h-4.5 w-4.5 text-amber" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight text-bone">
            Site Rescue
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
          {links.map((l) => (
            <a
              key={l.hash}
              href={`#${l.hash}`}
              onClick={() => onNavigate(l.hash)}
              className="text-sm text-muted transition-colors hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {showNewScan ? (
            <button
              type="button"
              onClick={onNewScan}
              className="inline-flex items-center gap-2 rounded-md bg-amber px-3.5 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              New scan
            </button>
          ) : (
            <a
              href="#scan"
              className="inline-flex items-center rounded-md border border-line px-3.5 py-2 text-[13px] font-medium text-bone transition-colors hover:border-amber/60 hover:text-amber focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber"
            >
              Scan a website
            </a>
          )}
        </div>
      </div>
    </header>
  );
}
