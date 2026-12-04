import { describe, expect, it } from "vitest";
import { entriesOf } from "./langs";
import type { EntryDraft, Lang } from "./model";
import { ALGORITHMS } from "./cpp/algorithms";
import { BITS } from "./cpp/bits";
import { CONTAINERS } from "./cpp/containers";
import { EXTRAS } from "./cpp/extras";
import { GNU } from "./cpp/gnu";
import { IO as CPP_IO } from "./cpp/io";
import { MATH } from "./cpp/math";
import { PB_DS } from "./cpp/pb_ds";
import { RANDOM } from "./cpp/random";
import { STRINGS as CPP_STRINGS } from "./cpp/strings";
import { TYPES } from "./cpp/types";
import { IO as PY_IO } from "./py/io";
import { ITER_FUNC } from "./py/iter_func";
import { NUMBERS } from "./py/numbers";
import { PERF } from "./py/perf";
import { PITFALLS } from "./py/pitfalls";
import { RECURSION } from "./py/recursion";
import { SORTING } from "./py/sorting";
import { STRINGS as PY_STRINGS } from "./py/strings";
import { STRUCTURES } from "./py/structures";

// T72 AC-1: every entry written before T62 follows its standard (ADR-T62-1).

type File = readonly [name: string, lang: Lang, drafts: readonly EntryDraft[]];

const FILES: readonly File[] = [
  ["io", "cpp", CPP_IO],
  ["types", "cpp", TYPES],
  ["containers", "cpp", CONTAINERS],
  ["algorithms", "cpp", ALGORITHMS],
  ["strings", "cpp", CPP_STRINGS],
  ["bits", "cpp", BITS],
  ["math", "cpp", MATH],
  ["random", "cpp", RANDOM],
  ["pb_ds", "cpp", PB_DS],
  ["gnu", "cpp", GNU],
  ["extras", "cpp", EXTRAS],
  ["io", "py", PY_IO],
  ["perf", "py", PERF],
  ["recursion", "py", RECURSION],
  ["structures", "py", STRUCTURES],
  ["sorting", "py", SORTING],
  ["iter_func", "py", ITER_FUNC],
  ["numbers", "py", NUMBERS],
  ["strings", "py", PY_STRINGS],
  ["pitfalls", "py", PITFALLS],
];

const incomplete = (e: EntryDraft): boolean =>
  (e.when ?? "") === "" || (e.examples ?? []).length === 0 || (e.explain ?? "") === "";

describe("T72 migration", () => {
  it.each(FILES.map(([name, lang, drafts]) => [`${lang}/${name}`, drafts] as const))(
    "every entry of %s has when, a full example and explain",
    (_file, drafts) => {
      expect(drafts.filter(incomplete).map((e) => e.id)).toEqual([]);
    },
  );

  it("no entry of either language is left without the new fields", () => {
    for (const lang of ["cpp", "py"] as const) {
      expect(
        entriesOf(lang)
          .filter(incomplete)
          .map((e) => e.id),
      ).toEqual([]);
    }
  });
});
