import { describe, expect, it } from "vitest";
import { CPP_EXAMPLE_OUTPUTS } from "./cpp/outputs";
import { entriesOf, LANGS } from "./langs";
import { EXAMPLE_MAX_LINES, type Entry, type Lang } from "./model";
import { findPost39Apis } from "./py/compat";
import { PY_EXAMPLE_OUTPUTS } from "./py/outputs";

// T62 AC-2: full examples are short whole programs with outputs recorded by the oracle (ADR-T62-1).

const EXAMPLE_OUTPUTS: Readonly<Record<Lang, Readonly<Record<string, readonly string[]>>>> = {
  cpp: CPP_EXAMPLE_OUTPUTS,
  py: PY_EXAMPLE_OUTPUTS,
};

const withExamples = (lang: Lang): readonly Entry[] =>
  entriesOf(lang).filter((e) => e.examples !== undefined);

describe("full examples", () => {
  it("EXAMPLE_MAX_LINES is 30", () => {
    expect(EXAMPLE_MAX_LINES).toBe(30);
  });

  it("every full example has a title and trimmed code of at most 30 lines", () => {
    for (const lang of LANGS) {
      for (const e of withExamples(lang)) {
        const ref = `${lang}/${e.id}`;
        expect(e.examples?.length, ref).toBeGreaterThanOrEqual(1);
        for (const ex of e.examples ?? []) {
          expect(ex.title.trim().length, ref).toBeGreaterThan(0);
          expect(ex.title, ref).toBe(ex.title.trim());
          expect(ex.code.trim().length, ref).toBeGreaterThan(0);
          expect(ex.code, ref).toBe(ex.code.trim());
          expect(ex.code.split("\n").length, `${ref} ${ex.title}`).toBeLessThanOrEqual(
            EXAMPLE_MAX_LINES,
          );
        }
      }
    }
  });

  it("every full example has its recorded output", () => {
    for (const lang of LANGS) {
      for (const e of withExamples(lang)) {
        const ref = `${lang}/${e.id}`;
        const recorded = EXAMPLE_OUTPUTS[lang][e.id];
        expect(recorded, ref).toBeDefined();
        expect(recorded?.length, ref).toBe(e.examples?.length);
        (e.examples ?? []).forEach((ex, i) => {
          expect(ex.output.length, `${ref} #${String(i + 1)}`).toBeGreaterThan(0);
          expect(ex.output, `${ref} #${String(i + 1)}`).toBe(recorded?.[i]);
        });
      }
    }
  });

  it("every recorded example output belongs to an entry with that many examples", () => {
    for (const lang of LANGS) {
      const byId = new Map(entriesOf(lang).map((e) => [e.id, e]));
      for (const [id, outputs] of Object.entries(EXAMPLE_OUTPUTS[lang])) {
        expect(byId.get(id)?.examples?.length, `${lang}/${id}`).toBe(outputs.length);
      }
    }
  });

  it("when and explain are trimmed non-empty text when present", () => {
    for (const lang of LANGS) {
      for (const e of entriesOf(lang)) {
        for (const text of [e.when, e.explain]) {
          if (text === undefined) continue;
          expect(text.length, `${lang}/${e.id}`).toBeGreaterThan(0);
          expect(text, `${lang}/${e.id}`).toBe(text.trim());
        }
      }
    }
  });

  it("every C++ full example is a whole program", () => {
    const entries = withExamples("cpp");
    expect(entries.length).toBeGreaterThan(0);
    for (const e of entries) {
      for (const ex of e.examples ?? []) {
        expect(ex.code, `${e.id} ${ex.title}`).toMatch(/^#include /m);
        expect(ex.code, `${e.id} ${ex.title}`).toContain("int main(");
      }
    }
  });

  it("Python full examples of non-judge entries use no post-3.9 API", () => {
    const entries = withExamples("py").filter((e) => e.judge !== true);
    expect(entries.length).toBeGreaterThan(0);
    for (const e of entries) {
      for (const ex of e.examples ?? []) {
        expect(findPost39Apis(ex.code), `${e.id} ${ex.title}`).toEqual([]);
      }
    }
  });
});
