import type { Entry, EntryDraft, Section, SectionMeta } from "../model";
import { IO, IO_META } from "./io";
import { ITER_FUNC, ITER_FUNC_META } from "./iter_func";
import { NUMBERS, NUMBERS_META } from "./numbers";
import { PY_EXAMPLE_OUTPUTS, PY_OUTPUTS } from "./outputs";
import { PERF, PERF_META } from "./perf";
import { PITFALLS, PITFALLS_META } from "./pitfalls";
import { RECURSION, RECURSION_META } from "./recursion";
import { SORTING, SORTING_META } from "./sorting";
import { STRINGS, STRINGS_META } from "./strings";
import { STRUCTURES, STRUCTURES_META } from "./structures";
import { CLASSES } from "./classes";
import { joinEntry } from "../join";

/** Each section in reading order, with its drafts and optional editorial metadata. */
const TABLE: readonly (readonly [
  id: string,
  title: string,
  drafts: readonly EntryDraft[],
  meta?: SectionMeta,
])[] = [
  ["io", "Entrada e saída rápidas", IO, IO_META],
  ["perf", "Desempenho", PERF, PERF_META],
  ["recursion", "Recursão", RECURSION, RECURSION_META],
  ["structures", "Estruturas", [...STRUCTURES, ...CLASSES.structures], STRUCTURES_META],
  ["sorting", "Ordenação", [...SORTING, ...CLASSES.sorting], SORTING_META],
  ["iter_func", "itertools e functools", [...ITER_FUNC, ...CLASSES.iter_func], ITER_FUNC_META],
  ["numbers", "Números", NUMBERS, NUMBERS_META],
  ["strings", "Strings", STRINGS, STRINGS_META],
  ["pitfalls", "Armadilhas", PITFALLS, PITFALLS_META],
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
