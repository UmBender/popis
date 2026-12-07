import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { entriesOf, sectionsOf } from "../langs";
import type { VisualBlock } from "../model";
import { layoutDiagram, type DiagramLayout, type SvgPrimitive } from "../visualLayout";

// T103 AC-1..AC-4: editorial intros, comparison tables, declarative visuals and enriched examples
// for the five core C++ topics (io, types, containers, algorithms, strings).

const CORE_TOPICS = ["io", "types", "containers", "algorithms", "strings"] as const;
const CORE_TOPIC_SET = new Set<string>(CORE_TOPICS);

const REQUIRED_VISUAL_ENTRIES = [
  "vector",
  "deque",
  "set",
  "lower_bound",
  "unique_erase",
  "sort",
] as const;

const TRIVIAL_ENTRIES = ["bits_stdcpp", "endl", "int"] as const;

const THEME_TOKENS = new Set(
  Array.from(
    readFileSync(resolve(process.cwd(), "src/ui/theme.css"), "utf8").matchAll(/(--[a-z-]+)\s*:/g),
    (m) => m[1] ?? "",
  ),
);

function expectTrimmedNonEmpty(value: string | undefined, label: string): void {
  expect(typeof value, label).toBe("string");
  expect(value?.trim().length, label).toBeGreaterThan(0);
  expect(value, label).toBe(value?.trim());
}

function expectOnlyThemeTokens(shapes: readonly SvgPrimitive[], label: string): void {
  const tokenPattern = /^var\((--[a-z-]+)\)$/;
  for (const shape of shapes) {
    const colors: string[] = [];
    if (shape.kind === "rect" || shape.kind === "circle") {
      colors.push(shape.fill, shape.stroke);
    } else if (shape.kind === "line") {
      colors.push(shape.stroke);
    } else {
      colors.push(shape.fill);
    }
    for (const color of colors) {
      const match = tokenPattern.exec(color);
      expect(match, `${label}: unexpected color literal ${color}`).not.toBeNull();
      const token = match?.[1] ?? "";
      expect(THEME_TOKENS.has(token), `${label}: unknown theme token ${token}`).toBe(true);
    }
  }
}

function expectWithinBounds(layout: DiagramLayout, label: string): void {
  expect(layout.width, label).toBeGreaterThan(0);
  expect(layout.height, label).toBeGreaterThan(0);
  expect(layout.viewBox, label).toBe(`0 0 ${String(layout.width)} ${String(layout.height)}`);
  expect(layout.ariaLabel.trim().length, label).toBeGreaterThan(0);

  for (const shape of layout.shapes) {
    if (shape.kind === "rect") {
      expect(shape.x, label).toBeGreaterThanOrEqual(0);
      expect(shape.y, label).toBeGreaterThanOrEqual(0);
      expect(shape.width, label).toBeGreaterThan(0);
      expect(shape.height, label).toBeGreaterThan(0);
      expect(shape.x + shape.width, label).toBeLessThanOrEqual(layout.width);
      expect(shape.y + shape.height, label).toBeLessThanOrEqual(layout.height);
    } else if (shape.kind === "circle") {
      expect(shape.r, label).toBeGreaterThan(0);
      expect(shape.cx - shape.r, label).toBeGreaterThanOrEqual(0);
      expect(shape.cy - shape.r, label).toBeGreaterThanOrEqual(0);
      expect(shape.cx + shape.r, label).toBeLessThanOrEqual(layout.width);
      expect(shape.cy + shape.r, label).toBeLessThanOrEqual(layout.height);
    } else if (shape.kind === "line") {
      expect(shape.x1, label).toBeGreaterThanOrEqual(0);
      expect(shape.x1, label).toBeLessThanOrEqual(layout.width);
      expect(shape.x2, label).toBeGreaterThanOrEqual(0);
      expect(shape.x2, label).toBeLessThanOrEqual(layout.width);
      expect(shape.y1, label).toBeGreaterThanOrEqual(0);
      expect(shape.y1, label).toBeLessThanOrEqual(layout.height);
      expect(shape.y2, label).toBeGreaterThanOrEqual(0);
      expect(shape.y2, label).toBeLessThanOrEqual(layout.height);
    } else {
      expect(shape.x, label).toBeGreaterThanOrEqual(0);
      expect(shape.x, label).toBeLessThanOrEqual(layout.width);
      expect(shape.y, label).toBeGreaterThanOrEqual(0);
      expect(shape.y, label).toBeLessThanOrEqual(layout.height);
      expect(shape.text.length, label).toBeGreaterThan(0);
    }
  }
}

function assertVisualBlockValid(block: VisualBlock, entryId: string): void {
  const label = `${entryId}:${block.title}`;
  expectTrimmedNonEmpty(block.title, entryId);
  if (block.caption !== undefined) {
    expectTrimmedNonEmpty(block.caption, label);
  }

  if (block.kind === "annotated") {
    expect(block.rows.length, label).toBeGreaterThan(0);
    for (const row of block.rows) {
      expectTrimmedNonEmpty(row.code, label);
      expectTrimmedNonEmpty(row.note, label);
    }
    return;
  }

  if (block.kind === "steps") {
    expect(block.columns.length, label).toBeGreaterThan(0);
    for (const col of block.columns) {
      expectTrimmedNonEmpty(col, label);
    }
    expect(block.rows.length, label).toBeGreaterThan(0);
    for (const row of block.rows) {
      expect(row.cells.length, label).toBe(block.columns.length);
      for (const cell of row.cells) {
        const text = typeof cell === "string" ? cell : cell.text;
        expectTrimmedNonEmpty(text, label);
      }
    }
    return;
  }

  const layout = layoutDiagram(block.diagram);
  expectWithinBounds(layout, label);
  expectOnlyThemeTokens(layout.shapes, label);
}

describe("T103 C++ core reference intros and visuals", () => {
  it("each of the 5 core C++ topics has summary, intro and valid comparison table", () => {
    const sections = sectionsOf("cpp");
    for (const topic of CORE_TOPICS) {
      const section = sections.find((s) => s.id === topic);
      expect(section, topic).toBeDefined();
      expectTrimmedNonEmpty(section?.summary, `${topic}.summary`);
      expectTrimmedNonEmpty(section?.intro, `${topic}.intro`);

      const cmp = section?.comparison;
      expect(cmp, `${topic}.comparison`).toBeDefined();
      expectTrimmedNonEmpty(cmp?.caption, `${topic}.comparison.caption`);
      expect(cmp?.head.length, `${topic}.comparison.head`).toBeGreaterThanOrEqual(2);
      for (const cell of cmp?.head ?? []) {
        expectTrimmedNonEmpty(cell, `${topic}.comparison.head`);
      }
      expect(cmp?.rows.length, `${topic}.comparison.rows`).toBeGreaterThanOrEqual(2);
      for (const row of cmp?.rows ?? []) {
        expect(row.length, `${topic}.comparison.row`).toBe(cmp?.head.length);
        for (const cell of row) {
          expectTrimmedNonEmpty(cell, `${topic}.comparison.cell`);
        }
      }
    }
  });

  it("each of the 5 core C++ topics has visuals on key entries without forcing trivial ones", () => {
    const coreEntries = entriesOf("cpp").filter((e) => CORE_TOPIC_SET.has(e.section));

    for (const topic of CORE_TOPICS) {
      const withVisuals = coreEntries.filter(
        (e) => e.section === topic && (e.visuals?.length ?? 0) > 0,
      );
      expect(withVisuals.length, topic).toBeGreaterThanOrEqual(1);
    }

    for (const id of REQUIRED_VISUAL_ENTRIES) {
      const entry = coreEntries.find((e) => e.id === id);
      expect(entry, id).toBeDefined();
      expect(entry?.visuals?.length ?? 0, id).toBeGreaterThanOrEqual(1);
    }

    for (const id of TRIVIAL_ENTRIES) {
      const entry = coreEntries.find((e) => e.id === id);
      expect(entry, id).toBeDefined();
      expect(entry?.visuals?.length ?? 0, id).toBe(0);
    }
  });

  it("T103 visuals cover all three VisualBlock kinds and all five DiagramSpec types", () => {
    const coreEntries = entriesOf("cpp").filter((e) => CORE_TOPIC_SET.has(e.section));
    const blocks = coreEntries.flatMap((e) => e.visuals ?? []);

    const kinds = new Set(blocks.map((b) => b.kind));
    expect(kinds.has("annotated")).toBe(true);
    expect(kinds.has("steps")).toBe(true);
    expect(kinds.has("diagram")).toBe(true);

    const diagramTypes = new Set(
      blocks.filter((b) => b.kind === "diagram").map((b) => b.diagram.type),
    );
    for (const type of ["memory", "range", "sequence", "tree", "bitmask"] as const) {
      expect(diagramTypes.has(type), type).toBe(true);
    }
  });

  it("all T103 visual blocks have consistent structure and valid bounded diagram layouts", () => {
    const coreEntries = entriesOf("cpp").filter((e) => CORE_TOPIC_SET.has(e.section));
    const entriesWithVisuals = coreEntries.filter((e) => (e.visuals?.length ?? 0) > 0);
    expect(entriesWithVisuals.length).toBeGreaterThan(0);

    for (const entry of entriesWithVisuals) {
      for (const block of entry.visuals ?? []) {
        assertVisualBlockValid(block, entry.id);
      }
    }
  });

  it("T103 enriched examples have trimmed explain and valid annotations across the 5 topics", () => {
    const coreEntries = entriesOf("cpp").filter((e) => CORE_TOPIC_SET.has(e.section));

    for (const topic of CORE_TOPICS) {
      const inTopic = coreEntries.filter((e) => e.section === topic);
      const hasEnriched = inTopic.some((e) =>
        e.examples.some((ex) => ex.explain !== undefined || (ex.annotations?.length ?? 0) > 0),
      );
      expect(hasEnriched, topic).toBe(true);
    }

    for (const entry of coreEntries) {
      for (const ex of entry.examples) {
        const label = `${entry.id}:${ex.title}`;
        if (ex.explain !== undefined) {
          expectTrimmedNonEmpty(ex.explain, `${label}.explain`);
        }
        if (ex.annotations !== undefined) {
          expect(ex.annotations.length, `${label}.annotations`).toBeGreaterThan(0);
          for (const ann of ex.annotations) {
            expectTrimmedNonEmpty(ann.code, `${label}.annotations.code`);
            expectTrimmedNonEmpty(ann.note, `${label}.annotations.note`);
          }
        }
      }
    }
  });
});
