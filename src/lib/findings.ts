import type { PlanEntry, PlanPriority, ScannerFinding } from "./api";

export const PRIORITY_ORDER: PlanPriority[] = [
  "fix_now",
  "fix_next",
  "improve_later",
];

export const PRIORITY_META: Record<
  PlanPriority,
  { label: string; blurb: string; tone: "now" | "next" | "later" }
> = {
  fix_now: {
    label: "FIX NOW",
    blurb: "Issues actively costing you traffic, revenue or access.",
    tone: "now",
  },
  fix_next: {
    label: "FIX NEXT",
    blurb: "Real problems with measurable impact — schedule them soon.",
    tone: "next",
  },
  improve_later: {
    label: "IMPROVE LATER",
    blurb: "Refinements worth doing once the urgent work is cleared.",
    tone: "later",
  },
};

export function normalizePriority(value: unknown): PlanPriority | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return (PRIORITY_ORDER as string[]).includes(key)
    ? (key as PlanPriority)
    : null;
}

const str = (value: unknown): string | null => {
  if (typeof value === "string" && value.trim()) return value.trim();
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  return null;
};

const first = (...values: unknown[]): string | null => {
  for (const v of values) {
    const s = str(v);
    if (s) return s;
  }
  return null;
};

export function getFindingId(
  finding: ScannerFinding,
  fallback: string,
): string {
  return (
    first(finding.findingId, finding.id, finding.key, finding.code) ?? fallback
  );
}

export function getTitle(
  finding?: ScannerFinding,
  entry?: PlanEntry,
  fallback = "Finding",
): string {
  return (
    first(
      finding?.title,
      entry?.problemTitle,
      finding?.name,
      finding?.label,
      finding?.check,
      finding?.message,
    ) ?? fallback
  );
}

export function getSeverity(finding?: ScannerFinding): string | null {
  return first(finding?.severity, finding?.level, finding?.impact);
}

export function getFindingUrl(finding?: ScannerFinding): string | null {
  return first(
    finding?.url,
    finding?.pageUrl,
    finding?.affectedUrl,
    finding?.page,
    finding?.location,
    finding?.resource,
  );
}

export function getObserved(finding?: ScannerFinding): string | null {
  return first(
    finding?.observed,
    finding?.observation,
    finding?.detail,
    finding?.details,
    finding?.message,
    finding?.description,
    finding?.summary,
  );
}

export function getCategory(finding?: ScannerFinding): string | null {
  return first(finding?.category, finding?.group, finding?.check, finding?.type);
}

const HANDLED_KEYS = new Set([
  "id",
  "findingId",
  "key",
  "code",
  "title",
  "name",
  "label",
  "problemTitle",
  "severity",
  "level",
  "impact",
  "url",
  "pageUrl",
  "affectedUrl",
  "page",
  "location",
  "resource",
  "observed",
  "observation",
  "detail",
  "details",
  "message",
  "description",
  "summary",
  "category",
  "group",
  "check",
  "type",
  "evidence",
  "raw",
]);

export interface EvidenceRow {
  label: string;
  value: string;
}

export function humanize(key: string): string {
  const spaced = key
    .replace(/[_-]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .trim();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

function formatValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean")
    return String(value);
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

/** Flattens whatever evidence the scanner actually sent. Nothing is invented. */
export function getEvidenceRows(finding?: ScannerFinding): EvidenceRow[] {
  if (!finding) return [];
  const rows: EvidenceRow[] = [];
  const push = (label: string, value: unknown) => {
    if (value === null || value === undefined || value === "") return;
    rows.push({ label, value: formatValue(value) });
  };

  const evidence = finding.evidence;
  if (Array.isArray(evidence)) {
    evidence.forEach((item, i) => {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        const rec = item as Record<string, unknown>;
        if ("label" in rec || "name" in rec) {
          push(
            humanize(String(rec.label ?? rec.name)),
            rec.value ?? rec.detail ?? rec.text ?? formatValue(rec),
          );
          return;
        }
        Object.entries(rec).forEach(([k, v]) => push(humanize(k), v));
        return;
      }
      push(`Evidence ${i + 1}`, item);
    });
  } else if (evidence && typeof evidence === "object") {
    Object.entries(evidence as Record<string, unknown>).forEach(([k, v]) =>
      push(humanize(k), v),
    );
  } else if (typeof evidence === "string") {
    push("Evidence", evidence);
  }

  for (const [key, value] of Object.entries(finding)) {
    if (HANDLED_KEYS.has(key)) continue;
    if (value === null || typeof value === "object") continue; // objects live in raw JSON
    push(humanize(key), value);
  }

  return rows;
}

export function getAcceptanceCriteria(entry?: PlanEntry): string[] {
  const raw = entry?.acceptanceCriteria;
  if (!raw) return [];
  const list = Array.isArray(raw) ? raw : [raw];
  return list
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        const rec = item as Record<string, unknown>;
        return str(rec.text ?? rec.criterion ?? rec.value) ?? formatValue(item);
      }
      return formatValue(item);
    })
    .filter((s): s is string => !!s);
}

export function hasRawEvidence(finding?: ScannerFinding): boolean {
  if (!finding) return false;
  return Object.keys(finding).length > 0;
}

export function findingMarkdown(
  id: string,
  finding?: ScannerFinding,
  entry?: PlanEntry,
): string {
  const lines: string[] = [];
  lines.push(`# ${getTitle(finding, entry)} (${id})`);
  const severity = getSeverity(finding);
  if (severity) lines.push(`Severity: ${severity}`);
  const url = getFindingUrl(finding);
  if (url) lines.push(`Affected URL: ${url}`);

  const observed = getObserved(finding);
  if (observed) lines.push("", "## Scanner observed", observed);

  if (entry?.explanation) lines.push("", "## Explanation", entry.explanation);
  if (entry?.whyItMatters)
    lines.push("", "## Why it matters", entry.whyItMatters);
  if (entry?.developerTask)
    lines.push("", "## Developer task", entry.developerTask);

  const criteria = getAcceptanceCriteria(entry);
  if (criteria.length) {
    lines.push("", "## Acceptance criteria");
    criteria.forEach((c) => lines.push(`- [ ] ${c}`));
  }

  const rows = getEvidenceRows(finding);
  if (rows.length) {
    lines.push("", "## Technical evidence");
    rows.forEach((r) => lines.push(`- ${r.label}: ${r.value}`));
  }

  return lines.join("\n");
}

export function hostOf(value?: string | null): string {
  if (!value) return "";
  try {
    return new URL(value).hostname;
  } catch {
    return value.replace(/^https?:\/\//i, "").replace(/\/.*$/, "");
  }
}

export function urlText(value: unknown): string | null {
  if (typeof value === "string") return value;
  const rec =
    value && typeof value === "object"
      ? (value as Record<string, unknown>)
      : null;
  return rec ? (str(rec.url ?? rec.href ?? rec.link) ?? null) : null;
}
