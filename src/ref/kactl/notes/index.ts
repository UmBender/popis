import type { SectionMeta, VisualBlock } from "../../model";
import { DATA_STRUCTURE_NOTES } from "./dataStructures";
import { GEOMETRY_NOTES } from "./geometry";
import { GRAPH_NOTES } from "./graph";
import { MATH_NOTES } from "./math";
import { STRINGS_NOTES } from "./strings";
import { TOPIC_NOTES } from "./topics";

/** Optional Portuguese editorial note for a KACTL topic (T101 AC-2, populated in T106). */
export type KactlTopicNote = SectionMeta;

/** Optional Portuguese editorial note for a KACTL algorithm (T101 AC-2, populated in T106). */
export type KactlEntryNote = {
  readonly when?: string;
  /** When not to reach for it, and what to use instead (ADR-T142-1). */
  readonly whenNot?: string;
  /** Input and output contract: lines `Entrada:`, `Saída:`, `Bordas:`, `Efeitos:` (ADR-T142-1). */
  readonly io?: string;
  readonly explain?: string;
  readonly pitfalls?: readonly string[];
  readonly visuals?: readonly VisualBlock[];
};

function mergeNullProto<T>(
  ...sources: readonly Readonly<Record<string, T>>[]
): Readonly<Record<string, T>> {
  const dict = Object.create(null) as Record<string, T>;
  for (const source of sources) {
    Object.assign(dict, source);
  }
  return dict;
}

/** Portuguese topic notes indexed by topic id. */
export const KACTL_TOPIC_NOTES: Readonly<Record<string, KactlTopicNote>> =
  mergeNullProto(TOPIC_NOTES);

/** Portuguese entry notes indexed by `topic/id`. */
export const KACTL_ENTRY_NOTES: Readonly<Record<string, KactlEntryNote>> = mergeNullProto(
  DATA_STRUCTURE_NOTES,
  GRAPH_NOTES,
  STRINGS_NOTES,
  MATH_NOTES,
  GEOMETRY_NOTES,
);

/** Returns the optional Portuguese note for a KACTL topic. */
export function kactlTopicNote(topic: string): KactlTopicNote | undefined {
  return KACTL_TOPIC_NOTES[topic];
}

/** Returns the optional Portuguese note for a KACTL algorithm (`topic/id`). */
export function kactlEntryNote(topic: string, id: string): KactlEntryNote | undefined {
  return KACTL_ENTRY_NOTES[`${topic}/${id}`];
}
