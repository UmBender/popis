import { describe, expect, it } from "vitest";
import { libraryEntries } from "../lib/entries";
import { entriesOf } from "./langs";
import type { ComplexityRow, VisualBlock } from "./model";

// T142 AC-4: the four pilot entries, one per archetype, follow the reference-notes
// heuristic: when not to use, a free-text io contract with its checklist lines,
// pitfalls as "symptom → cause → how to avoid" and the visual of their archetype.

type Archetype = "A" | "B" | "C" | "D";

/** The fields the heuristic looks at, for a language or library entry. */
type Note = {
  readonly whenNot?: string;
  readonly io?: string;
  readonly pitfalls?: readonly string[];
  readonly visuals?: readonly VisualBlock[];
  readonly complexity?:
    string | { readonly time: string; readonly memory: string } | readonly ComplexityRow[];
};

const entry = (lang: "cpp" | "py", id: string): Note | undefined =>
  entriesOf(lang).find((e) => e.id === id);

const libEntry = (group: string, id: string): Note | undefined =>
  libraryEntries.find((e) => e.group === group && e.id === id);

const PILOT: readonly (readonly [ref: string, archetype: Archetype, note: Note | undefined])[] = [
  ["cpp/unordered_map", "A", entry("cpp", "unordered_map")],
  ["lib/math/factorization", "B", libEntry("math", "factorization")],
  ["py/late_binding_closure", "C", entry("py", "late_binding_closure")],
  ["cpp/clz", "D", entry("cpp", "clz")],
];

const IO_LINES = ["Entrada:", "Saída:", "Bordas:", "Efeitos:"] as const;

const diagrams = (note: Note | undefined): readonly string[] =>
  (note?.visuals ?? []).flatMap((v) => (v.kind === "diagram" ? [v.diagram.type] : []));
const kinds = (note: Note | undefined): readonly string[] =>
  (note?.visuals ?? []).map((v) => v.kind);

describe("reference heuristic pilot", () => {
  it.each(PILOT)("pilot entry %s exists", (ref, _archetype, note) => {
    expect(note, ref).toBeDefined();
  });

  it.each(PILOT)("pilot entry %s says when not to use it", (ref, _archetype, note) => {
    expect(note?.whenNot?.trim().length ?? 0, ref).toBeGreaterThan(0);
  });

  it.each(PILOT)("pilot entry %s io contract has every checklist line", (ref, _a, note) => {
    const lines = (note?.io ?? "").split("\n");
    for (const label of IO_LINES) {
      const line = lines.find((l) => l.startsWith(label));
      expect(line, `${ref} ${label}`).toBeDefined();
      expect(line?.slice(label.length).trim().length ?? 0, `${ref} ${label}`).toBeGreaterThan(0);
    }
  });

  it.each(PILOT)("pilot entry %s pitfalls read symptom, cause, fix", (ref, _a, note) => {
    expect(note?.pitfalls?.length ?? 0, ref).toBeGreaterThan(0);
    for (const pitfall of note?.pitfalls ?? []) {
      const parts = pitfall.split(" → ");
      expect(parts, `${ref}: ${pitfall}`).toHaveLength(3);
      for (const part of parts) expect(part.trim().length, `${ref}: ${pitfall}`).toBeGreaterThan(0);
    }
  });

  it("structure pilot has a cost table per operation and a memory diagram", () => {
    const [, , note] = PILOT[0]!;
    expect(Array.isArray(note?.complexity)).toBe(true);
    expect(diagrams(note)).toContain("memory");
  });

  it("algorithm pilot has a step-by-step table", () => {
    const [, , note] = PILOT[1]!;
    expect(kinds(note)).toContain("steps");
  });

  it("language pilot has a line-by-line annotated block", () => {
    const [, , note] = PILOT[2]!;
    expect(kinds(note)).toContain("annotated");
  });

  it("bits pilot has a bitmask diagram and the zero case in its io contract", () => {
    const [, , note] = PILOT[3]!;
    expect(diagrams(note)).toContain("bitmask");
    const borders = (note?.io ?? "").split("\n").find((l) => l.startsWith("Bordas:")) ?? "";
    expect(borders).toMatch(/\b0\b/);
  });
});
