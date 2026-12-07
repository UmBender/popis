import type { Entry, EntryDraft, Section, SectionMeta } from "../model";
import { ALGORITHMS } from "./algorithms";
import { BITS } from "./bits";
import { CONTAINERS } from "./containers";
import { EXTRAS } from "./extras";
import { GNU } from "./gnu";
import { IO } from "./io";
import { MATH } from "./math";
import { CPP_EXAMPLE_OUTPUTS, CPP_OUTPUTS } from "./outputs";
import { PB_DS } from "./pb_ds";
import { RANDOM } from "./random";
import { STRINGS } from "./strings";
import { TYPES } from "./types";
import { CLASSES } from "./classes";
import { joinEntry } from "../join";

/** Each section in reading order, with its drafts and optional editorial metadata. */
const TABLE: readonly (readonly [
  id: string,
  title: string,
  drafts: readonly EntryDraft[],
  meta?: SectionMeta,
])[] = [
  ["io", "Template e I/O", IO],
  ["types", "Tipos e limites", [...TYPES, ...CLASSES.types]],
  ["containers", "Contêineres", [...CONTAINERS, ...CLASSES.containers]],
  ["algorithms", "Algoritmos", ALGORITHMS],
  ["strings", "Strings", STRINGS],
  ["bits", "Bits", BITS],
  ["math", "Matemática", MATH],
  ["random", "Aleatório e tempo", RANDOM],
  ["pb_ds", "pb_ds", PB_DS],
  ["gnu", "Extensões GNU", GNU],
  ["extras", "Extras", [...EXTRAS, ...CLASSES.extras]],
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
