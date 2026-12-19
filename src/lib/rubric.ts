// The completeness rubric of the reference-notes heuristic, per archetype
// (ADR-T142-1, ADR-T144-1).
import type { LibraryEntry } from "./model";

/** What `entry` still lacks for its archetype, one message each; empty when complete. */
export function rubric(_entry: LibraryEntry): readonly string[] {
  throw new Error("todo");
}
