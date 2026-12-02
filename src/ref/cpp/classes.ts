import type { EntryDraft } from "../model";

/** Entries about classes, operators, comparators and references (T62, ADR-T62-1). */
export const CLASSES: {
  readonly types: readonly EntryDraft[];
  readonly containers: readonly EntryDraft[];
  readonly extras: readonly EntryDraft[];
} = { types: [], containers: [], extras: [] };
