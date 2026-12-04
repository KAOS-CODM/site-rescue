export type Severity = "critical" | "high" | "medium" | "low";
export type Priority = "fix-now" | "fix-next" | "improve-later";

export interface EvidenceItem {
  label: string;
  value: string;
}

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  priority: Priority;
  category: string;
  /** Raw scanner observation — never AI-authored. */
  observed: string;
  url: string;
  /** AI-generated plain-language explanation. */
  explanation: string;
  /** AI-generated impact statement. */
  whyItMatters: string;
  /** AI-generated developer task. */
  devTask: string;
  /** AI-generated acceptance criteria. */
  acceptanceCriteria: string[];
  /** Scanner evidence. */
  evidence: EvidenceItem[];
  /** Raw scanner payload, when the scanner returned one. */
  raw?: Record<string, unknown>;
}

export type SkipReason =
  | "robots-disallow"
  | "crawl-limit"
  | "off-origin"
  | "non-html";

export interface DiscoveredUrl {
  url: string;
  reason: SkipReason;
  detail: string;
}

export interface CrawledPage {
  url: string;
  status: number;
  ttfbMs: number;
  findings: number;
}

export interface ScanResult {
  /** Demonstration data for the redesigned interface, not a live crawl. */
  sample: true;
  host: string;
  origin: string;
  status: "complete";
  startedAt: string;
  durationMs: number;
  httpStatus: number;
  httpStatusText: string;
  ttfbMs: number;
  pagesScanned: number;
  pageLimit: number;
  urlsDiscovered: number;
  robotsTxt: "found" | "missing";
  pages: CrawledPage[];
  discovered: DiscoveredUrl[];
  findings: Finding[];
}

export const skipReasonLabel: Record<SkipReason, string> = {
  "robots-disallow": "Blocked by robots.txt",
  "crawl-limit": "Beyond 10-page crawl limit",
  "off-origin": "Outside same-origin boundary",
  "non-html": "Not an HTML document",
};

export const severityLabel: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

export const priorityMeta: Record<
  Priority,
  { label: string; blurb: string }
> = {
  "fix-now": {
    label: "FIX NOW",
    blurb: "Issues actively costing you traffic, revenue or access right now.",
  },
  "fix-next": {
    label: "FIX NEXT",
    blurb: "Real problems with measurable impact — schedule them this sprint.",
  },
  "improve-later": {
    label: "IMPROVE LATER",
    blurb: "Refinements worth doing once the urgent work is cleared.",
  },
};

export const sampleScan: ScanResult = {
  sample: true,
  host: "northwind-supply.com",
  origin: "https://northwind-supply.com",
  status: "complete",
  startedAt: "2025-03-11T09:42:17Z",
  durationMs: 21840,
  httpStatus: 200,
  httpStatusText: "OK",
  ttfbMs: 684,
  pagesScanned: 10,
  pageLimit: 10,
  urlsDiscovered: 47,
  robotsTxt: "found",
  pages: [
    { url: "/", status: 200, ttfbMs: 684, findings: 4 },
    { url: "/products", status: 200, ttfbMs: 712, findings: 3 },
    { url: "/products/bearings", status: 200, ttfbMs: 905, findings: 2 },
    { url: "/products/fasteners", status: 200, ttfbMs: 877, findings: 2 },
    { url: "/about", status: 200, ttfbMs: 641, findings: 1 },
    { url: "/contact", status: 200, ttfbMs: 630, findings: 1 },
    { url: "/blog", status: 200, ttfbMs: 1180, findings: 2 },
    { url: "/blog/iso-9001-sourcing", status: 200, ttfbMs: 1240, findings: 1 },
    { url: "/quote", status: 500, ttfbMs: 2310, findings: 1 },
    { url: "/support/returns", status: 404, ttfbMs: 318, findings: 1 },
  ],
  discovered: [
    {
      url: "https://northwind-supply.com/admin/login",
      reason: "robots-disallow",
      detail:
        "robots.txt line 4 — Disallow: /admin/ for User-agent: *. Site Rescue honours robots.txt and did not request this URL.",
    },
    {
      url: "https://northwind-supply.com/checkout",
      reason: "robots-disallow",
      detail:
        "robots.txt line 6 — Disallow: /checkout for User-agent: *. Not requested.",
    },
    {
      url: "https://northwind-supply.com/products/seals",
      reason: "crawl-limit",
      detail:
        "Queued at position 11. This scan stopped at the 10-page limit before reaching it.",
    },
    {
      url: "https://northwind-supply.com/blog/supply-chain-2025",
      reason: "crawl-limit",
      detail: "Queued at position 14. Not reached within the 10-page limit.",
    },
    {
      url: "https://cdn.northwind-supply.com/assets/catalogue",
      reason: "off-origin",
      detail:
        "Different host to the scan origin (northwind-supply.com). Crawling stays same-origin by design.",
    },
    {
      url: "https://northwind-supply.com/catalogue-2025.pdf",
      reason: "non-html",
      detail:
        "Content-Type: application/pdf. Only HTML documents are parsed for findings.",
    },
  ],
  findings: [
    {
      id: "SR-INDEX-001",
      title: "Homepage is served with a noindex directive",
      severity: "critical",
      priority: "fix-now",
      category: "Indexing",
      observed:
        'GET / returned 200 OK with the response header "x-robots-tag: noindex, nofollow" and a matching <meta name="robots" content="noindex"> in <head>.',
      url: "https://northwind-supply.com/",
      explanation:
        "Your homepage loads normally for visitors, but it carries two separate instructions telling search engines not to index it or follow its links. This usually survives from a staging environment where blocking crawlers was intentional.",
      whyItMatters:
        "A noindex homepage is removed from search results entirely, and nofollow stops ranking signals reaching every page it links to. In practice the whole site becomes invisible to organic search.",
      devTask:
        "Remove the x-robots-tag header from the production response and delete the robots meta tag from the homepage template. Confirm the staging-only middleware that sets them is gated behind an environment check.",
      acceptanceCriteria: [
        "curl -I https://northwind-supply.com/ returns no x-robots-tag header.",
        "The rendered homepage HTML contains no <meta name=\"robots\"> noindex directive.",
        "Google Search Console URL Inspection reports the homepage as \"Indexing allowed\".",
        "Staging responses still return noindex so the staging site stays private.",
      ],
      evidence: [
        { label: "Response header", value: "x-robots-tag: noindex, nofollow" },
        {
          label: "Meta tag",
          value: '<meta name="robots" content="noindex, nofollow">',
        },
        { label: "HTTP status", value: "200 OK" },
        { label: "Detected on", value: "1 of 10 pages crawled" },
      ],
      raw: {
        findingId: "SR-INDEX-001",
        url: "https://northwind-supply.com/",
        status: 200,
        headers: {
          "content-type": "text/html; charset=utf-8",
          "x-robots-tag": "noindex, nofollow",
        },
        selectors: ['head > meta[name="robots"]'],
        matchedAt: { line: 14, column: 5 },
        detector: "indexing.robots-directive",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-AVAIL-002",
      title: "Quote request page returns HTTP 500",
      severity: "critical",
      priority: "fix-now",
      category: "Availability",
      observed:
        "GET /quote returned 500 Internal Server Error after 2310 ms TTFB. The response body contained no HTML document.",
      url: "https://northwind-supply.com/quote",
      explanation:
        "The page your main navigation points at for quote requests is failing on the server. Every visitor who clicks \"Request a quote\" sees an error page instead of the form.",
      whyItMatters:
        "This is a direct break in your primary conversion path. Repeated 5xx responses also cause search engines to reduce crawl frequency across the site.",
      devTask:
        "Reproduce the 500 on /quote, inspect the server log for the stack trace at the recorded timestamp, and fix the failing handler. Add an uptime check for /quote so regressions surface immediately.",
      acceptanceCriteria: [
        "GET /quote returns 200 OK with the quote form rendered.",
        "A submitted quote request reaches the sales inbox in staging and production.",
        "Server logs show no unhandled exceptions on the /quote route over a 24-hour window.",
        "An automated uptime check monitors /quote and alerts on non-200 responses.",
      ],
      evidence: [
        { label: "HTTP status", value: "500 Internal Server Error" },
        { label: "TTFB", value: "2310 ms" },
        { label: "Content-Length", value: "0" },
        { label: "Linked from", value: "/ , /products , /contact" },
      ],
      raw: {
        findingId: "SR-AVAIL-002",
        url: "https://northwind-supply.com/quote",
        status: 500,
        ttfbMs: 2310,
        contentLength: 0,
        requestedAt: "2025-03-11T09:42:31Z",
        inboundLinks: [
          "https://northwind-supply.com/",
          "https://northwind-supply.com/products",
          "https://northwind-supply.com/contact",
        ],
        detector: "availability.status-code",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-LINK-004",
      title: "Internal link points to a 404 page",
      severity: "high",
      priority: "fix-now",
      category: "Links",
      observed:
        'The footer link labelled "Returns policy" on 10 of 10 crawled pages resolves to /support/returns, which returned 404 Not Found.',
      url: "https://northwind-supply.com/support/returns",
      explanation:
        "A link repeated in your site-wide footer leads nowhere. Because it appears on every page, the scanner found it ten times in ten pages.",
      whyItMatters:
        "Site-wide broken links waste crawl budget and send customers looking for returns information into a dead end, which drives avoidable support contacts.",
      devTask:
        "Either restore the /support/returns page or update the footer link to the current returns URL and add a 301 redirect from the old path.",
      acceptanceCriteria: [
        "The footer \"Returns policy\" link resolves to a 200 OK page.",
        "/support/returns returns either 200 or a 301 to the live returns page.",
        "No crawled page reports a 404 for an internal link.",
      ],
      evidence: [
        { label: "HTTP status", value: "404 Not Found" },
        { label: "Occurrences", value: "10 of 10 pages crawled" },
        { label: "Anchor text", value: "Returns policy" },
        { label: "Source selector", value: "footer > nav > ul > li:nth-child(3) > a" },
      ],
      raw: {
        findingId: "SR-LINK-004",
        target: "https://northwind-supply.com/support/returns",
        status: 404,
        occurrences: 10,
        anchorText: "Returns policy",
        sourceSelector: "footer > nav > ul > li:nth-child(3) > a",
        detector: "links.internal-404",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-META-007",
      title: "Four pages have no meta description",
      severity: "medium",
      priority: "fix-next",
      category: "SEO",
      observed:
        'No <meta name="description"> element was present on /products/bearings, /products/fasteners, /blog and /blog/iso-9001-sourcing.',
      url: "https://northwind-supply.com/products/bearings",
      explanation:
        "These pages leave search engines to assemble their own snippet from body copy, which often produces fragments of navigation or boilerplate.",
      whyItMatters:
        "Snippets are the sales pitch in the search result. Hand-written descriptions typically lift click-through rate on commercial pages noticeably.",
      devTask:
        "Add a unique 150–160 character meta description to each of the four affected templates, sourced from the page's own summary field rather than a shared default.",
      acceptanceCriteria: [
        "All four pages render a unique meta description between 150 and 160 characters.",
        "No two crawled pages share the same description string.",
        "The CMS blocks publishing a page with an empty description field.",
      ],
      evidence: [
        { label: "Pages affected", value: "4 of 10 pages crawled" },
        { label: "Selector checked", value: 'head > meta[name="description"]' },
        {
          label: "Affected URLs",
          value:
            "/products/bearings, /products/fasteners, /blog, /blog/iso-9001-sourcing",
        },
      ],
      raw: {
        findingId: "SR-META-007",
        affected: [
          "https://northwind-supply.com/products/bearings",
          "https://northwind-supply.com/products/fasteners",
          "https://northwind-supply.com/blog",
          "https://northwind-supply.com/blog/iso-9001-sourcing",
        ],
        selector: 'head > meta[name="description"]',
        present: false,
        detector: "seo.meta-description",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-PERF-011",
      title: "Hero image ships at 2.4 MB and blocks LCP",
      severity: "high",
      priority: "fix-next",
      category: "Performance",
      observed:
        "/ loaded hero-warehouse.png at 2,418,944 bytes, 3200×1800 px, served as image/png with no width or height attributes and no responsive srcset.",
      url: "https://northwind-supply.com/",
      explanation:
        "The largest element on your homepage is an uncompressed PNG roughly eight times larger than it needs to be, and the browser cannot reserve space for it before it arrives.",
      whyItMatters:
        "It dominates Largest Contentful Paint on mobile connections and causes layout shift as it loads — both are measured Core Web Vitals and both affect ranking and bounce rate.",
      devTask:
        "Convert the hero to AVIF with a WebP fallback, generate 640/1280/1920 px variants behind a srcset, and add explicit width and height attributes plus fetchpriority=\"high\".",
      acceptanceCriteria: [
        "The hero image transfers under 200 KB at 1920 px wide.",
        "The <img> element declares width, height and a srcset with at least three variants.",
        "Lab-measured LCP on the homepage is under 2.5 s on a simulated 4G connection.",
        "Cumulative Layout Shift attributable to the hero is 0.",
      ],
      evidence: [
        { label: "Transfer size", value: "2,418,944 bytes (2.4 MB)" },
        { label: "Intrinsic dimensions", value: "3200 × 1800 px" },
        { label: "Content-Type", value: "image/png" },
        { label: "srcset", value: "absent" },
        { label: "Dimensions attributes", value: "absent" },
      ],
      raw: {
        findingId: "SR-PERF-011",
        resource:
          "https://northwind-supply.com/assets/hero-warehouse.png",
        bytes: 2418944,
        contentType: "image/png",
        intrinsic: { width: 3200, height: 1800 },
        attributes: { srcset: null, width: null, height: null, loading: null },
        isLcpCandidate: true,
        detector: "performance.image-weight",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-HEAD-014",
      title: "Two H1 headings on the products page",
      severity: "medium",
      priority: "fix-next",
      category: "Structure",
      observed:
        "/products contains two <h1> elements: \"Northwind Supply\" in the masthead and \"Industrial Products\" in the page body.",
      url: "https://northwind-supply.com/products",
      explanation:
        "The site name is marked up as a top-level heading in the masthead, so every page competes with itself for its own main heading.",
      whyItMatters:
        "Screen reader users navigating by heading hear two page titles, and search engines get a weaker signal about what the page is actually about.",
      devTask:
        "Change the masthead site name to a <span> or <p> inside the existing link, leaving exactly one <h1> per page for the page title.",
      acceptanceCriteria: [
        "Every crawled page renders exactly one <h1> element.",
        "The masthead site name keeps its visual styling and remains a link to /.",
        "Heading levels descend without skipping (h1 → h2 → h3).",
      ],
      evidence: [
        { label: "H1 count", value: "2" },
        { label: "First H1", value: "Northwind Supply (header > a > h1)" },
        { label: "Second H1", value: "Industrial Products (main > h1)" },
        { label: "Pages affected", value: "10 of 10 pages crawled" },
      ],
      raw: {
        findingId: "SR-HEAD-014",
        url: "https://northwind-supply.com/products",
        h1Count: 2,
        headings: [
          { level: 1, text: "Northwind Supply", selector: "header > a > h1" },
          { level: 1, text: "Industrial Products", selector: "main > h1" },
        ],
        detector: "structure.heading-outline",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-A11Y-019",
      title: "Twelve images are missing alt text",
      severity: "medium",
      priority: "improve-later",
      category: "Accessibility",
      observed:
        "12 <img> elements across 5 crawled pages have no alt attribute. 8 of them sit inside product links.",
      url: "https://northwind-supply.com/products/bearings",
      explanation:
        "Product thumbnails are rendered without alternative text, so assistive technology announces the file name or nothing at all.",
      whyItMatters:
        "Images inside links are the only label a screen reader user gets for that link, and alt text is also how image search understands your catalogue.",
      devTask:
        "Add descriptive alt text from the product name field for every catalogue image, and set alt=\"\" on purely decorative images.",
      acceptanceCriteria: [
        "Every <img> element has an alt attribute.",
        "Images inside links describe the link destination, not the file.",
        "Decorative images use an explicit empty alt attribute.",
      ],
      evidence: [
        { label: "Images without alt", value: "12" },
        { label: "Pages affected", value: "5 of 10 pages crawled" },
        { label: "Inside a link", value: "8 of 12" },
      ],
      raw: {
        findingId: "SR-A11Y-019",
        count: 12,
        insideLink: 8,
        pages: [
          "https://northwind-supply.com/products",
          "https://northwind-supply.com/products/bearings",
          "https://northwind-supply.com/products/fasteners",
          "https://northwind-supply.com/blog",
          "https://northwind-supply.com/about",
        ],
        detector: "a11y.image-alt",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-SCHEMA-023",
      title: "No structured data on product pages",
      severity: "low",
      priority: "improve-later",
      category: "SEO",
      observed:
        "No application/ld+json block, microdata or RDFa was found on /products/bearings or /products/fasteners.",
      url: "https://northwind-supply.com/products/fasteners",
      explanation:
        "Your product pages describe stock, lead times and specifications in prose, but nothing machine-readable tells search engines these are products.",
      whyItMatters:
        "Product structured data is what unlocks rich results such as availability and price in search listings, which lift click-through on commercial queries.",
      devTask:
        "Emit a Product JSON-LD block per product page populated from the existing catalogue data, including name, sku, brand and offers.availability.",
      acceptanceCriteria: [
        "Each product page includes one valid Product JSON-LD block.",
        "The Rich Results Test reports no errors for the markup.",
        "Values match the visible on-page content exactly.",
      ],
      evidence: [
        { label: "ld+json blocks", value: "0" },
        { label: "Microdata items", value: "0" },
        { label: "Pages checked", value: "2 product pages" },
      ],
      raw: {
        findingId: "SR-SCHEMA-023",
        pages: [
          "https://northwind-supply.com/products/bearings",
          "https://northwind-supply.com/products/fasteners",
        ],
        jsonLdBlocks: 0,
        microdataItems: 0,
        detector: "seo.structured-data",
        detectorVersion: "2.4.1",
      },
    },
    {
      id: "SR-CACHE-027",
      title: "Static assets served without cache headers",
      severity: "low",
      priority: "improve-later",
      category: "Performance",
      observed:
        "9 CSS and JS responses under /assets/ returned no cache-control or expires header.",
      url: "https://northwind-supply.com/assets/app.css",
      explanation:
        "Fingerprinted build assets are re-downloaded on every visit because nothing tells the browser they are safe to keep.",
      whyItMatters:
        "Repeat visitors pay the full download cost every time, which slows navigation and adds avoidable bandwidth on mobile.",
      devTask:
        "Set cache-control: public, max-age=31536000, immutable on fingerprinted files under /assets/ and keep HTML documents on a short no-cache policy.",
      acceptanceCriteria: [
        "All fingerprinted assets return a long-lived immutable cache-control header.",
        "HTML documents still revalidate on each request.",
        "A deploy produces new fingerprints so stale assets are never served.",
      ],
      evidence: [
        { label: "Assets affected", value: "9" },
        { label: "cache-control", value: "absent" },
        { label: "expires", value: "absent" },
      ],
      raw: {
        findingId: "SR-CACHE-027",
        count: 9,
        sample: [
          "https://northwind-supply.com/assets/app.css",
          "https://northwind-supply.com/assets/app.js",
          "https://northwind-supply.com/assets/vendor.js",
        ],
        headers: { "cache-control": null, expires: null },
        detector: "performance.cache-policy",
        detectorVersion: "2.4.1",
      },
    },
  ],
};
