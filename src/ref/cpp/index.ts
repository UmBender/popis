import type { Entry, EntryDraft, Section, SectionMeta } from "../model";
import { ALGORITHMS, ALGORITHMS_META } from "./algorithms";
import { BITS, BITS_META } from "./bits";
import { CONTAINERS, CONTAINERS_META } from "./containers";
import { EXTRAS, EXTRAS_META } from "./extras";
import { GNU, GNU_META } from "./gnu";
import { IO, IO_META } from "./io";
import { MATH, MATH_META } from "./math";
import { CPP_EXAMPLE_OUTPUTS, CPP_OUTPUTS } from "./outputs";
import { PB_DS, PB_DS_META } from "./pb_ds";
import { RANDOM, RANDOM_META } from "./random";
import { STRINGS, STRINGS_META } from "./strings";
import { TYPES, TYPES_META } from "./types";
import { CLASSES } from "./classes";
import { joinEntry } from "../join";

/** Each section in reading order, with its drafts and optional editorial metadata. */
const TABLE: readonly (readonly [
  id: string,
  title: string,
  drafts: readonly EntryDraft[],
  meta?: SectionMeta,
])[] = [
  ["io", "Template e I/O", IO, IO_META],
  ["types", "Tipos e limites", [...TYPES, ...CLASSES.types], TYPES_META],
  ["containers", "Contêineres", [...CONTAINERS, ...CLASSES.containers], CONTAINERS_META],
  ["algorithms", "Algoritmos", ALGORITHMS, ALGORITHMS_META],
  ["strings", "Strings", STRINGS, STRINGS_META],
  ["bits", "Bits", BITS, BITS_META],
  ["math", "Matemática", MATH, MATH_META],
  ["random", "Aleatório e tempo", RANDOM, RANDOM_META],
  ["pb_ds", "pb_ds", PB_DS, PB_DS_META],
  ["gnu", "Extensões GNU", GNU, GNU_META],
  ["extras", "Extras", [...EXTRAS, ...CLASSES.extras], EXTRAS_META],
];

/** The sections of the C++ reference, in reading order. */
export const CPP_SECTIONS: readonly Section[] = TABLE.map(([id, title, , meta]) => ({
  id,
  lang: "cpp",
  title,
  ...meta,
}));

/**
 * Every C++ entry, grouped by section, with its recorded output. The oracle records
 * one output per entry, and `model.test.ts` fails when one is missing.
 */
export const CPP_ENTRIES: readonly Entry[] = TABLE.flatMap(([section, , drafts]) =>
  drafts.map((draft) => joinEntry(draft, "cpp", section, CPP_OUTPUTS, CPP_EXAMPLE_OUTPUTS)),
);
