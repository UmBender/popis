/** Rows, summaries, views and search over the KACTL data (T63). */
import type { KactlData, KactlEntry, KactlRow, KactlTopic, KactlView } from "./model";

export function allRows(data: KactlData): readonly KactlRow[] {
  throw new Error(`todo ${data.commit}`);
}

export function countOf(topic: KactlTopic): number {
  throw new Error(`todo ${topic.id}`);
}

export function summary(entry: KactlEntry): string {
  throw new Error(`todo ${entry.id}`);
}

/** Unknown topic → home; known topic with an unknown id → that topic. */
export function resolveView(data: KactlData, view: KactlView | null): KactlView {
  throw new Error(`todo ${data.commit} ${String(view?.kind)}`);
}

export function findEntry(data: KactlData, topic: string, id: string): KactlEntry | null {
  throw new Error(`todo ${data.commit} ${topic} ${id}`);
}

export function searchKactl(rows: readonly KactlRow[], query: string): readonly KactlRow[] {
  throw new Error(`todo ${String(rows.length)} ${query}`);
}
