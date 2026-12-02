import type { EntryDraft } from "../model";

/** Entries about classes, dunders, dataclasses and generators (T62, ADR-T62-1). */
export const CLASSES: {
  readonly structures: readonly EntryDraft[];
  readonly sorting: readonly EntryDraft[];
  readonly iter_func: readonly EntryDraft[];
} = { structures: [], sorting: [], iter_func: [] };
