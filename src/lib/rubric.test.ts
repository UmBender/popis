import { describe, expect, it } from "vitest";
import type { DiagramSpec, VisualBlock } from "../ref/visual";
import type { Archetype, LibraryEntry } from "./model";
import { rubric } from "./rubric";

const diagram = (spec: DiagramSpec): VisualBlock => ({
  kind: "diagram",
  title: "d",
  diagram: spec,
});

const MEMORY = diagram({ type: "memory", cells: [{ value: "1" }] });
const TREE = diagram({ type: "tree", nodes: [{ id: "a", label: "a" }] });
const RANGE = diagram({ type: "range", items: ["1"], ranges: [] });
const BITMASK = diagram({ type: "bitmask", rows: [{ bits: "0101" }] });
// The graph diagram arrives with T147.
const GRAPH = diagram({ type: "graph" } as unknown as DiagramSpec);
const STEPS: VisualBlock = {
  kind: "steps",
  title: "s",
  columns: ["i"],
  rows: [{ cells: ["0"] }],
};
const ANNOTATED: VisualBlock = {
  kind: "annotated",
  title: "a",
  rows: [{ code: "x;", note: "n" }],
};

const IO = "Entrada: n >= 0.\nSaída: a soma.\nBordas: n = 0 dá 0.\nEfeitos: nenhum.";

const VISUAL: Record<Archetype, VisualBlock | undefined> = {
  structure: MEMORY,
  algorithm: STEPS,
  language: ANNOTATED,
  math: BITMASK,
  infra: undefined,
};

function entry(archetype: Archetype, change: Partial<LibraryEntry> = {}): LibraryEntry {
  const visual = VISUAL[archetype];
  return {
    id: "sample",
    group: "math",
    title: "Sample",
    archetype,
    origin: "popis",
    author: "author",
    date: "2026-12-19",
    code: "int f();",
    when: "quando",
    whenNot: "quando não",
    io: IO,
    complexity: { time: "O(n)", memory: "O(1)" },
    example: { title: "ex", code: "int main() {}" },
    output: "",
    visuals: visual ? [visual] : [],
    pitfalls: ["sintoma → causa → como evitar"],
    ...change,
  };
}

const PITFALL = "armadilha fora do formato sintoma → causa → como evitar: ";
const VISUAL_A = "falta o visual do arquétipo: memory ou tree";
const VISUAL_B = "falta o visual do arquétipo: steps ou graph";
const VISUAL_C = "falta o visual do arquétipo: annotated";
const VISUAL_D = "falta o visual do arquétipo: bitmask ou steps";

describe("rubric", () => {
  it.each<[string, LibraryEntry]>([
    ["structure with a memory diagram", entry("structure")],
    ["structure with a tree diagram", entry("structure", { visuals: [TREE] })],
    ["algorithm with a steps table", entry("algorithm")],
    ["algorithm with a graph diagram", entry("algorithm", { visuals: [GRAPH] })],
    ["language entry with an annotated block", entry("language")],
    ["math entry with a bitmask diagram", entry("math")],
    ["math entry with a table of cases", entry("math", { visuals: [STEPS] })],
    [
      "infra entry with only when, code and complexity",
      entry("infra", { whenNot: undefined, io: undefined, pitfalls: [], visuals: [] }),
    ],
    ["entry with the visual after another one", entry("math", { visuals: [ANNOTATED, BITMASK] })],
  ])("rubric accepts a complete %s", (_name, sample) => {
    expect(rubric(sample)).toEqual([]);
  });

  it.each<[string, string, LibraryEntry]>([
    ["falta when", "when is blank", entry("structure", { when: "  " })],
    ["falta code", "the template is empty", entry("algorithm", { code: "" })],
    ["falta whenNot", "whenNot is missing", entry("language", { whenNot: undefined })],
    ["falta whenNot", "whenNot is blank", entry("math", { whenNot: " \n " })],
    [
      "io sem a linha Entrada:",
      "io has no input line",
      entry("structure", { io: IO.replace("Entrada: n >= 0.\n", "") }),
    ],
    [
      "io sem a linha Saída:",
      "the output line is empty",
      entry("algorithm", { io: IO.replace("Saída: a soma.", "Saída:  ") }),
    ],
    [
      "io sem a linha Bordas:",
      "the borders label is not at the line start",
      entry("language", { io: IO.replace("Bordas:", "- Bordas:") }),
    ],
    [
      "io sem a linha Efeitos:",
      "io has no effects line",
      entry("math", { io: IO.replace("\nEfeitos: nenhum.", "") }),
    ],
    ["falta armadilha", "there is no pitfall", entry("structure", { pitfalls: [] })],
    [
      `${PITFALL}sintoma → causa`,
      "a pitfall has two parts",
      entry("algorithm", { pitfalls: ["sintoma → causa"] }),
    ],
    [
      `${PITFALL}a → b → c → d`,
      "a pitfall has four parts",
      entry("language", { pitfalls: ["a → b → c → d"] }),
    ],
    [
      `${PITFALL}a →   → c`,
      "a pitfall has a blank part",
      entry("math", { pitfalls: ["x → y → z", "a →   → c"] }),
    ],
    [VISUAL_A, "a structure has a range diagram", entry("structure", { visuals: [RANGE] })],
    [VISUAL_B, "an algorithm has an annotated block", entry("algorithm", { visuals: [ANNOTATED] })],
    [VISUAL_C, "a language entry has a steps table", entry("language", { visuals: [STEPS] })],
    [VISUAL_D, "a math entry has a memory diagram", entry("math", { visuals: [MEMORY] })],
    [
      "complexidade sem tempo",
      "time is blank",
      entry("structure", { complexity: { time: " ", memory: "O(n)" } }),
    ],
    [
      "complexidade sem memória",
      "memory is empty",
      entry("algorithm", { complexity: { time: "O(n)", memory: "" } }),
    ],
    ["falta when", "infra has no when", entry("infra", { when: "" })],
    ["falta code", "infra has no code", entry("infra", { code: " " })],
    [
      "complexidade sem memória",
      "infra has no memory cost",
      entry("infra", { complexity: { time: "O(n)", memory: "" } }),
    ],
  ])("rubric reports only '%s' when %s", (message, _case, sample) => {
    expect(rubric(sample)).toEqual([message]);
  });

  it("rubric reports each of the four io lines when io is missing", () => {
    expect(rubric(entry("structure", { io: undefined }))).toEqual([
      "io sem a linha Entrada:",
      "io sem a linha Saída:",
      "io sem a linha Bordas:",
      "io sem a linha Efeitos:",
    ]);
  });

  it("rubric reports every missing item of an entry at once", () => {
    const sample = entry("algorithm", { when: "", whenNot: "", visuals: [] });
    expect(rubric(sample)).toEqual(["falta when", "falta whenNot", VISUAL_B]);
  });
});
