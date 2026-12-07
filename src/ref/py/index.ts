import type { Entry, EntryDraft, Section, SectionMeta } from "../model";
import { IO } from "./io";
import { ITER_FUNC } from "./iter_func";
import { NUMBERS } from "./numbers";
import { PY_EXAMPLE_OUTPUTS, PY_OUTPUTS } from "./outputs";
import { PERF } from "./perf";
import { PITFALLS } from "./pitfalls";
import { RECURSION } from "./recursion";
import { SORTING } from "./sorting";
import { STRINGS } from "./strings";
import { STRUCTURES } from "./structures";
import { CLASSES } from "./classes";
import { joinEntry } from "../join";

/** Each section in reading order, with its drafts and optional editorial metadata. */
const TABLE: readonly (readonly [
  id: string,
  title: string,
  drafts: readonly EntryDraft[],
  meta?: SectionMeta,
])[] = [
  ["io", "Entrada e saída rápidas", IO],
  ["perf", "Desempenho", PERF],
  ["recursion", "Recursão", RECURSION],
  ["structures", "Estruturas", [...STRUCTURES, ...CLASSES.structures]],
  ["sorting", "Ordenação", [...SORTING, ...CLASSES.sorting]],
  ["iter_func", "itertools e functools", [...ITER_FUNC, ...CLASSES.iter_func]],
  ["numbers", "Números", NUMBERS],
  ["strings", "Strings", STRINGS],
  ["pitfalls", "Armadilhas", PITFALLS],
];

/** The sections of the Python reference, in reading order (ADR-T47-1). */
export const PY_SECTIONS: readonly Section[] = TABLE.map(([id, title, , meta]) => ({
  id,
  lang: "py",
  title,
  ...meta,
}));

/**
 * Every Python entry, grouped by section, with its recorded output. The oracle records
 * one output per entry, and `model.test.ts` fails when one is missing.
 */
export const PY_ENTRIES: readonly Entry[] = TABLE.flatMap(([section, , drafts]) =>
  drafts.map((draft) => joinEntry(draft, "py", section, PY_OUTPUTS, PY_EXAMPLE_OUTPUTS)),
);
