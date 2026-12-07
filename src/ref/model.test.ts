import { describe, expect, it } from "vitest";
import { CPP_OUTPUTS } from "./cpp/outputs";
import { entriesOf, LANG_DOCS, LANG_LABEL, LANG_TARGET, LANGS, sectionsOf } from "./langs";
import type {
  ComparisonTable,
  Entry,
  ExampleDraft,
  Lang,
  Section,
  SectionMeta,
  VisualBlock,
} from "./model";
import { PY_OUTPUTS } from "./py/outputs";

// T46 AC-1 / T47 AC-1: one model for every language; ids, sections and outputs hold together.

const OUTPUTS: Readonly<Record<Lang, Readonly<Record<string, string>>>> = {
  cpp: CPP_OUTPUTS,
  py: PY_OUTPUTS,
};

describe("reference model", () => {
  it("entry ids are unique within a language", () => {
    for (const lang of LANGS) {
      const ids = entriesOf(lang).map((e) => e.id);
      expect(new Set(ids).size, lang).toBe(ids.length);
    }
  });

  it("every entry section exists", () => {
    for (const lang of LANGS) {
      const sections = new Set(sectionsOf(lang).map((s) => s.id));
      for (const entry of entriesOf(lang)) {
        expect(sections.has(entry.section), entry.id).toBe(true);
        expect(entry.lang).toBe(lang);
      }
    }
  });

  it("every example has a recorded output", () => {
    for (const lang of LANGS) {
      const map = OUTPUTS[lang];
      for (const entry of entriesOf(lang)) {
        expect(Object.hasOwn(map, entry.id), `${lang}/${entry.id}`).toBe(true);
        expect(entry.output, `${lang}/${entry.id}`).toBe(map[entry.id]);
        expect(entry.output.length, `${lang}/${entry.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("every recorded output belongs to an entry", () => {
    for (const lang of LANGS) {
      const ids = new Set(entriesOf(lang).map((e) => e.id));
      for (const id of Object.keys(OUTPUTS[lang])) expect(ids.has(id), `${lang}/${id}`).toBe(true);
    }
  });

  it("entriesOf and sectionsOf return the language content", () => {
    expect(LANGS).toEqual(["cpp", "py"]);
    expect(LANG_LABEL).toEqual({ cpp: "C++", py: "Python" });
    expect(LANG_TARGET.cpp).toContain("gnu++20");
    expect(LANG_TARGET.py).toContain("3.9");
    expect(LANG_DOCS).toEqual({ cpp: "cppreference", py: "docs.python.org" });

    const expected: Readonly<Record<Lang, readonly string[]>> = {
      cpp: [
        "io",
        "types",
        "containers",
        "algorithms",
        "strings",
        "bits",
        "math",
        "random",
        "pb_ds",
        "gnu",
        "extras",
      ],
      py: [
        "io",
        "perf",
        "recursion",
        "structures",
        "sorting",
        "iter_func",
        "numbers",
        "strings",
        "pitfalls",
      ],
    };

    for (const lang of LANGS) {
      const sections = sectionsOf(lang);
      expect(
        sections.map((s) => s.id),
        lang,
      ).toEqual(expected[lang]);
      // Entries come grouped by section, in section order.
      const order = entriesOf(lang).map((e) => sections.findIndex((s) => s.id === e.section));
      expect(order, lang).toEqual([...order].sort((a, b) => a - b));
    }
  });

  it("sections accept optional editorial metadata and entries accept visual hooks", () => {
    const table: ComparisonTable = {
      caption: "Comparação de contêineres",
      head: ["Contêiner", "Busca"],
      rows: [["vector", "O(1)"]],
    };
    const meta: SectionMeta = {
      summary: "Sequências, conjuntos e mapas.",
      intro: "Escolha pela operação dominante.",
      comparison: table,
    };
    const section: Section = {
      id: "containers",
      lang: "cpp",
      title: "Contêineres",
      ...meta,
    };
    const visuals: readonly VisualBlock[] = [
      {
        kind: "diagram",
        title: "size vs capacity",
        caption: "Dobro ao encher.",
        diagram: {
          type: "memory",
          cells: [
            { value: "2", state: "used" },
            { value: "livre", state: "free" },
          ],
          ranges: [{ from: 0, to: 1, label: "size() = 1", tone: "correct" }],
        },
      },
      {
        kind: "steps",
        title: "sort + unique",
        columns: ["Passo", "Estado"],
        rows: [{ cells: ["sort", { text: "[2, 5]", code: true, tone: "accent" }] }],
      },
      {
        kind: "annotated",
        title: "insert no início",
        lang: "cpp",
        rows: [{ code: "v.insert(v.begin(), 0);", note: "Desloca O(n) elementos." }],
      },
    ];
    const ex: ExampleDraft = {
      title: "Demo",
      code: "int main() {}",
      explain: "Programa mínimo.",
      annotations: [{ code: "int main()", note: "Ponto de entrada." }],
    };
    const entry: Entry = {
      id: "demo",
      lang: "cpp",
      section: section.id,
      title: "demo",
      signature: "demo()",
      when: "Quando precisar.",
      example: "demo();",
      output: "",
      examples: [{ ...ex, output: "" }],
      explain: "Explicação.",
      pitfalls: ["Nenhuma."],
      tags: ["demo"],
      visuals,
    };
    expect(section.summary).toBe("Sequências, conjuntos e mapas.");
    expect(section.comparison?.rows).toEqual([["vector", "O(1)"]]);
    expect(entry.visuals?.map((v) => v.kind)).toEqual(["diagram", "steps", "annotated"]);
    expect(entry.examples[0]?.annotations).toEqual([
      { code: "int main()", note: "Ponto de entrada." },
    ]);
  });

  it("every shipped entry satisfies required when, examples and explain", () => {
    for (const lang of LANGS) {
      for (const entry of entriesOf(lang)) {
        const tag = `${lang}/${entry.id}`;
        expect(typeof entry.when, tag).toBe("string");
        expect(entry.when.trim().length, tag).toBeGreaterThan(0);
        expect(Array.isArray(entry.examples), tag).toBe(true);
        expect(entry.examples.length, tag).toBeGreaterThan(0);
        expect(typeof entry.explain, tag).toBe("string");
        expect(entry.explain.trim().length, tag).toBeGreaterThan(0);
        for (const ex of entry.examples) {
          expect(ex.title.trim().length, `${tag}:${ex.title}`).toBeGreaterThan(0);
          expect(ex.code.trim().length, `${tag}:${ex.title}`).toBeGreaterThan(0);
          expect(typeof ex.output, `${tag}:${ex.title}`).toBe("string");
        }
      }
    }
  });
});
