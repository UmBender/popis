// The registry of the own library: one `index.ts` and one `outputs.ts` per group
// folder, so a group never edits another group's file (ADR-T144-1).
import type { LibraryDraft, LibraryEntry } from "./model";

/** What `entries/<group>/index.ts` exports. */
export type GroupIndex = { readonly entries: readonly LibraryDraft[] };

/** What `entries/<group>/outputs.ts` exports: the output of each example, by entry id. */
export type GroupOutputs = { readonly outputs: Readonly<Record<string, string>> };

/**
 * Joins the group modules, keyed by path ("./entries/<group>/index.ts"), in the
 * order of `GROUPS`. Throws on an unknown group, an entry in another group's
 * folder, a repeated id, a missing output or an output with no entry.
 */
export function joinEntries(
  _indexes: Readonly<Record<string, GroupIndex>>,
  _outputs: Readonly<Record<string, GroupOutputs>>,
): readonly LibraryEntry[] {
  throw new Error("todo");
}

export const libraryEntries: readonly LibraryEntry[] = joinEntries(
  import.meta.glob<GroupIndex>("./entries/*/index.ts", { eager: true }),
  import.meta.glob<GroupOutputs>("./entries/*/outputs.ts", { eager: true }),
);
