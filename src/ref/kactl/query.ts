/** Rows, summaries, views and search over the KACTL data (T63). */
import { normalize } from "../search";
import type { EntryLicense, KactlData, KactlEntry, KactlRow, KactlTopic, KactlView } from "./model";

const SUMMARY_LIMIT = 120;

const entriesOfTopic = (topic: KactlTopic) => topic.sections.flatMap((s) => s.entries);

export function allRows(data: KactlData): readonly KactlRow[] {
  return data.topics.flatMap((topic) =>
    topic.sections.flatMap((section) =>
      section.entries.map((entry) => ({
        entry,
        topicTitle: topic.title,
        sectionTitle: section.title,
      })),
    ),
  );
}

export function countOf(topic: KactlTopic): number {
  return entriesOfTopic(topic).length;
}

const textOf = (entry: KactlEntry) =>
  entry.kind === "link" ? entry.blurb : (entry.description ?? "");

export function summary(entry: KactlEntry): string {
  if (entry.kind === "link") return entry.blurb;
  const text = textOf(entry);
  const end = text.indexOf(". ");
  const sentence = end === -1 ? text : text.slice(0, end + 1);
  return sentence.length > SUMMARY_LIMIT ? `${sentence.slice(0, SUMMARY_LIMIT - 1)}…` : sentence;
}

export function findEntry(data: KactlData, topic: string, id: string): KactlEntry | null {
  const found = data.topics.find((t) => t.id === topic);
  if (found === undefined) return null;
  return entriesOfTopic(found).find((e) => e.id === id) ?? null;
}

/** Unknown topic → home; known topic with an unknown id → that topic. */
export function resolveView(data: KactlData, view: KactlView | null): KactlView {
  if (view === null || view.kind === "home" || !data.topics.some((t) => t.id === view.topic)) {
    return { kind: "home" };
  }
  if (view.kind === "entry" && findEntry(data, view.topic, view.id) === null) {
    return { kind: "topic", topic: view.topic };
  }
  return view;
}

/** How well a row matches, lower is better; null: no match. */
function rank(row: KactlRow, query: string, terms: readonly string[]): number | null {
  const name = normalize(row.entry.name);
  const text = normalize(textOf(row.entry));
  const titles = [normalize(row.topicTitle), normalize(row.sectionTitle)];
  if (name.startsWith(query)) return 0;
  if (name.includes(query)) return 1;
  if (text.includes(query)) return 2;
  if (titles.some((t) => t.includes(query))) return 3;
  const all = [name, text, ...titles].join("\n");
  return terms.every((t) => all.includes(t)) ? 4 : null;
}

export function searchKactl(rows: readonly KactlRow[], query: string): readonly KactlRow[] {
  const q = normalize(query);
  if (q === "") return rows;
  const terms = q.split(" ");
  return rows
    .map((row, index) => ({ row, index, score: rank(row, q, terms) }))
    .filter((x): x is { row: KactlRow; index: number; score: number } => x.score !== null)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .map((x) => x.row);
}

/** License filter value for KACTL entries, including link-only entries (T101 AC-5). */
export type KactlLicenseFilter = EntryLicense | "link";

/** Quick filters for KACTL rows (T101 AC-5). */
export type KactlFilter = {
  readonly query?: string;
  readonly topic?: string;
  readonly license?: KactlLicenseFilter;
};

const LICENSE_ORDER: readonly KactlLicenseFilter[] = [
  "CC0",
  "Unlicense",
  "MIT",
  "BSL-1.0",
  "GFDL-1.2",
  "maintainer-permission",
  "link",
];

/** Filters KACTL rows by topic, license/link status and search query. */
export function filterKactlRows(
  rows: readonly KactlRow[],
  filter: KactlFilter,
): readonly KactlRow[] {
  const filtered = rows.filter((row) => {
    if (filter.topic !== undefined && filter.topic !== "" && row.entry.topic !== filter.topic) {
      return false;
    }
    if (filter.license !== undefined) {
      if (filter.license === "link") {
        if (row.entry.kind !== "link") return false;
      } else if (row.entry.kind !== "full" || row.entry.license !== filter.license) {
        return false;
      }
    }
    return true;
  });
  return searchKactl(filtered, filter.query ?? "");
}

/** Distinct license or link values present in `rows`, in display order. */
export function availableKactlLicenses(rows: readonly KactlRow[]): readonly KactlLicenseFilter[] {
  const present = new Set<KactlLicenseFilter>();
  for (const row of rows) {
    present.add(row.entry.kind === "link" ? "link" : row.entry.license);
  }
  return LICENSE_ORDER.filter((l) => present.has(l));
}
