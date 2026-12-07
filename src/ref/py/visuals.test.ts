import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { DiagramSpec, VisualBlock } from "../visual";
import { layoutDiagram, type DiagramLayout, type SvgPrimitive } from "../visualLayout";
import { PY_ENTRIES, PY_SECTIONS } from "./index";

// T105 AC-1..AC-4: editorial metadata, enriched examples and declarative visuals
// across all 9 Python reference topics.

const PY_TOPICS = [
  "io",
  "perf",
  "recursion",
  "structures",
  "sorting",
  "iter_func",
  "numbers",
  "strings",
  "pitfalls",
] as const;

const REQUIRED_VISUAL_IDS = [
  "deque",
  "heapq_min",
  "bisect_left",
  "bisect_right",
  "slicing",
  "shallow_matrix_mul",
] as const;

const TRIVIAL_NO_VISUAL_IDS = ["print_sep_end", "print_unpack", "ord_chr", "str_zfill"] as const;

const THEME_TOKENS = new Set(
  Array.from(
    readFileSync(resolve(process.cwd(), "src/ui/theme.css"), "utf8").matchAll(/(--[a-z-]+)\s*:/g),
    (m) => m[1] ?? "",
  ),
);

function expectTrimmedNonEmpty(value: string | undefined, label: string): void {
  expect(value, label).toBeDefined();
  const text = value ?? "";
  expect(text.trim().length, label).toBeGreaterThan(0);
  expect(text, label).toBe(text.trim());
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

describe("python reference intros and visuals", () => {
  it("all 9 Python sections define trimmed summary, intro and valid comparison table", () => {
    expect(PY_SECTIONS.map((s) => s.id)).toEqual([...PY_TOPICS]);

    for (const section of PY_SECTIONS) {
      expectTrimmedNonEmpty(section.summary, `${section.id}.summary`);
      expectTrimmedNonEmpty(section.intro, `${section.id}.intro`);

      expect(section.comparison, `${section.id}.comparison`).toBeDefined();
      const comparison = section.comparison;
      if (comparison === undefined) continue;

      expectTrimmedNonEmpty(comparison.caption, `${section.id}.comparison.caption`);
      expect(comparison.head.length, `${section.id}.comparison.head`).toBeGreaterThanOrEqual(2);
      for (const [colIdx, header] of comparison.head.entries()) {
        expectTrimmedNonEmpty(header, `${section.id}.comparison.head[${String(colIdx)}]`);
      }

      expect(comparison.rows.length, `${section.id}.comparison.rows`).toBeGreaterThanOrEqual(2);
      for (const [rowIdx, row] of comparison.rows.entries()) {
        expect(row.length, `${section.id}.comparison.rows[${String(rowIdx)}]`).toBe(
          comparison.head.length,
        );
        for (const [colIdx, cell] of row.entries()) {
          expectTrimmedNonEmpty(
            cell,
            `${section.id}.comparison.rows[${String(rowIdx)}][${String(colIdx)}]`,
          );
        }
      }
    }
  });

  it("each of the 9 Python topics has visuals on key entries without forcing trivial ones", () => {
    const byId = new Map(PY_ENTRIES.map((e) => [e.id, e]));

    for (const topic of PY_TOPICS) {
      const withVisuals = PY_ENTRIES.filter(
        (e) => e.section === topic && (e.visuals?.length ?? 0) > 0,
      );
      expect(withVisuals.length, topic).toBeGreaterThanOrEqual(1);
    }

    const iterFuncWithVisuals = PY_ENTRIES.filter(
      (e) => e.section === "iter_func" && (e.visuals?.length ?? 0) > 0,
    );
    expect(iterFuncWithVisuals.length, "iter_func").toBeGreaterThanOrEqual(2);

    for (const id of REQUIRED_VISUAL_IDS) {
      const entry = byId.get(id);
      expect(entry, id).toBeDefined();
      expect(entry?.visuals?.length ?? 0, id).toBeGreaterThan(0);
    }

    const hasBitmaskEntry = ["bitpack_int", "int_base_bin_hex"].some((id) =>
      byId.get(id)?.visuals?.some((v) => v.kind === "diagram" && v.diagram.type === "bitmask"),
    );
    expect(hasBitmaskEntry, "bitpack_int or int_base_bin_hex bitmask diagram").toBe(true);

    for (const id of TRIVIAL_NO_VISUAL_IDS) {
      const entry = byId.get(id);
      expect(entry, id).toBeDefined();
      expect(entry?.visuals, id).toBeUndefined();
    }
  });

  it("Python visuals cover all three VisualBlock kinds and all five DiagramSpec types", () => {
    const kinds = new Set<VisualBlock["kind"]>();
    const diagramTypes = new Set<DiagramSpec["type"]>();

    for (const entry of PY_ENTRIES) {
      for (const block of entry.visuals ?? []) {
        kinds.add(block.kind);
        if (block.kind === "diagram") {
          diagramTypes.add(block.diagram.type);
        }
      }
    }

    expect(kinds).toEqual(new Set(["annotated", "steps", "diagram"]));
    expect(diagramTypes).toEqual(new Set(["memory", "range", "sequence", "tree", "bitmask"]));
  });

  it("all Python visual blocks have consistent structure and valid bounded diagram layouts", () => {
    let totalBlocks = 0;

    for (const entry of PY_ENTRIES) {
      if (entry.visuals === undefined) continue;
      expect(entry.visuals.length, entry.id).toBeGreaterThan(0);

      for (const [idx, block] of entry.visuals.entries()) {
        totalBlocks += 1;
        const label = `${entry.id}.visuals[${String(idx)}]`;
        expectTrimmedNonEmpty(block.title, `${label}.title`);
        if (block.caption !== undefined) {
          expectTrimmedNonEmpty(block.caption, `${label}.caption`);
        }

        if (block.kind === "annotated") {
          expect(block.rows.length, `${label}.rows`).toBeGreaterThan(0);
          for (const [rIdx, row] of block.rows.entries()) {
            expectTrimmedNonEmpty(row.code, `${label}.rows[${String(rIdx)}].code`);
            expectTrimmedNonEmpty(row.note, `${label}.rows[${String(rIdx)}].note`);
          }
        } else if (block.kind === "steps") {
          expect(block.columns.length, `${label}.columns`).toBeGreaterThanOrEqual(2);
          for (const [cIdx, col] of block.columns.entries()) {
            expectTrimmedNonEmpty(col, `${label}.columns[${String(cIdx)}]`);
          }
          expect(block.rows.length, `${label}.rows`).toBeGreaterThanOrEqual(1);
          for (const [rIdx, row] of block.rows.entries()) {
            expect(row.cells.length, `${label}.rows[${String(rIdx)}].cells`).toBe(
              block.columns.length,
            );
            for (const [cIdx, cell] of row.cells.entries()) {
              const text = typeof cell === "string" ? cell : cell.text;
              expectTrimmedNonEmpty(text, `${label}.rows[${String(rIdx)}].cells[${String(cIdx)}]`);
            }
          }
        } else {
          const layout = layoutDiagram(block.diagram);
          expectWithinBounds(layout, label);
          expectOnlyThemeTokens(layout.shapes, label);
        }
      }
    }

    expect(totalBlocks).toBeGreaterThan(0);
  });

  it("Python enriched examples have trimmed explain and valid annotations across all 9 topics", () => {
    const enrichedTopics = new Set<string>();

    for (const entry of PY_ENTRIES) {
      for (const [idx, ex] of entry.examples.entries()) {
        const label = `${entry.id}.examples[${String(idx)}]`;
        if (ex.explain !== undefined) {
          expectTrimmedNonEmpty(ex.explain, `${label}.explain`);
          enrichedTopics.add(entry.section);
        }
        if (ex.annotations !== undefined) {
          expect(ex.annotations.length, `${label}.annotations`).toBeGreaterThan(0);
          for (const [aIdx, ann] of ex.annotations.entries()) {
            expectTrimmedNonEmpty(ann.code, `${label}.annotations[${String(aIdx)}].code`);
            expectTrimmedNonEmpty(ann.note, `${label}.annotations[${String(aIdx)}].note`);
          }
          enrichedTopics.add(entry.section);
        }
      }
    }

    for (const topic of PY_TOPICS) {
      expect(enrichedTopics.has(topic), topic).toBe(true);
    }
  });
});
