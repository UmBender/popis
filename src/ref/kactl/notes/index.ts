import type { SectionMeta, VisualBlock } from "../../model";

/** Optional Portuguese editorial note for a KACTL topic (T101 AC-2, populated in T106). */
export type KactlTopicNote = SectionMeta;

/** Optional Portuguese editorial note for a KACTL algorithm (T101 AC-2, populated in T106). */
export type KactlEntryNote = {
  readonly when?: string;
  readonly explain?: string;
  readonly pitfalls?: readonly string[];
  readonly visuals?: readonly VisualBlock[];
};

/** Portuguese topic notes indexed by topic id (empty by default in T101). */
export const KACTL_TOPIC_NOTES: Readonly<Record<string, KactlTopicNote>> = {};

/** Portuguese entry notes indexed by `topic/id` (empty by default in T101). */
export const KACTL_ENTRY_NOTES: Readonly<Record<string, KactlEntryNote>> = {};

/** Returns the optional Portuguese note for a KACTL topic. */
export function kactlTopicNote(topic: string): KactlTopicNote | undefined {
  return Object.hasOwn(KACTL_TOPIC_NOTES, topic) ? KACTL_TOPIC_NOTES[topic] : undefined;
}

/** Returns the optional Portuguese note for a KACTL algorithm (`topic/id`). */
export function kactlEntryNote(topic: string, id: string): KactlEntryNote | undefined {
  const key = `${topic}/${id}`;
  return Object.hasOwn(KACTL_ENTRY_NOTES, key) ? KACTL_ENTRY_NOTES[key] : undefined;
}
