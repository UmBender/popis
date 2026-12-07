import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { KACTL_DATA } from "../index";
import { findEntry } from "../query";
import { KACTL_COMMIT } from "../source";
import { layoutDiagram, type DiagramLayout, type SvgPrimitive } from "../../visualLayout";
import { KACTL_ENTRY_NOTES, KACTL_TOPIC_NOTES, kactlEntryNote, kactlTopicNote } from "./index";

// T106 AC-1..AC-4: Portuguese KACTL notes and declarative visuals layer separate from data.json.

const TOPICS_WITH_COMPARISON = new Set([
  "data-structures",
  "numerical",
  "number-theory",
  "graph",
  "geometry",
  "strings",
  "various",
]);

const FIRST_WAVE_ENTRY_KEYS = [
  "data-structures/fenwicktree",
  "data-structures/segmenttree",
  "data-structures/lazysegmenttree",
  "data-structures/unionfind",
  "data-structures/rmq",
  "data-structures/orderstatistictree",
  "graph/dinic",
  "graph/mincostmaxflow",
  "graph/bellmanford",
  "graph/floydwarshall",
  "graph/toposort",
  "graph/scc",
  "graph/biconnectedcomponents",
  "graph/lca",
  "graph/hld",
  "strings/kmp",
  "strings/zfunc",
  "strings/hashing",
  "strings/ahocorasick",
  "strings/suffixarray",
  "number-theory/modulararithmetic",
  "number-theory/modpow",
  "number-theory/fasteratosthenes",
  "number-theory/euclid",
  "number-theory/crt",
  "numerical/fastfouriertransform",
  "numerical/numbertheoretictransform",
  "geometry/point",
  "geometry/convexhull",
  "geometry/lineintersection",
  "geometry/polygonarea",
] as const;

const THEME_TOKENS = new Set(
  Array.from(
    readFileSync(resolve(process.cwd(), "src/ui/theme.css"), "utf8").matchAll(/(--[a-z-]+)\s*:/g),
    (m) => m[1] ?? "",
  ),
);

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

function expectValidDiagramLayout(layout: DiagramLayout, label: string): void {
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

describe("kactl Portuguese notes", () => {
  it("kactl notes stay separate from data.json and guard prototype keys", () => {
    expect(Object.getPrototypeOf(KACTL_TOPIC_NOTES)).toBeNull();
    expect(Object.getPrototypeOf(KACTL_ENTRY_NOTES)).toBeNull();

    expect(kactlTopicNote("toString")).toBeUndefined();
    expect(kactlTopicNote("constructor")).toBeUndefined();
    expect(kactlTopicNote("valueOf")).toBeUndefined();
    expect(kactlTopicNote("__proto__")).toBeUndefined();
    expect(kactlTopicNote("nonexistent-topic")).toBeUndefined();

    expect(kactlEntryNote("constructor", "valueOf")).toBeUndefined();
    expect(kactlEntryNote("toString", "hasOwnProperty")).toBeUndefined();
    expect(kactlEntryNote("graph", "nonexistent-entry")).toBeUndefined();

    expect(Object.keys(KACTL_TOPIC_NOTES)).toHaveLength(10);
    expect(Object.keys(KACTL_ENTRY_NOTES)).toHaveLength(31);

    expect(KACTL_DATA.commit).toBe(KACTL_COMMIT);
    let totalEntries = 0;
    for (const topic of KACTL_DATA.topics) {
      expect("summary" in topic, topic.id).toBe(false);
      expect("intro" in topic, topic.id).toBe(false);
      expect("comparison" in topic, topic.id).toBe(false);
      for (const section of topic.sections) {
        for (const entry of section.entries) {
          totalEntries += 1;
          expect("when" in entry, entry.path).toBe(false);
          expect("explain" in entry, entry.path).toBe(false);
          expect("pitfalls" in entry, entry.path).toBe(false);
          expect("visuals" in entry, entry.path).toBe(false);
        }
      }
    }
    expect(totalEntries).toBe(145);
  });

  it("every KACTL topic has a valid Portuguese topic note and no stale topic keys", () => {
    const topicIds = KACTL_DATA.topics.map((t) => t.id);
    const noteKeys = Object.keys(KACTL_TOPIC_NOTES);

    expect(noteKeys.length).toBe(topicIds.length);
    for (const key of noteKeys) {
      expect(topicIds, `stale topic note key: ${key}`).toContain(key);
    }

    for (const topicId of topicIds) {
      const note = kactlTopicNote(topicId);
      expect(note, topicId).toBeDefined();
      expect(note?.summary?.trim().length ?? 0, topicId).toBeGreaterThan(0);
      expect(note?.intro?.trim().length ?? 0, topicId).toBeGreaterThan(0);

      if (TOPICS_WITH_COMPARISON.has(topicId)) {
        expect(note?.comparison, `${topicId} comparison`).toBeDefined();
        const cols = note?.comparison?.head.length ?? 0;
        expect(cols, `${topicId} comparison columns`).toBeGreaterThanOrEqual(2);
        expect(
          note?.comparison?.rows.length ?? 0,
          `${topicId} comparison rows`,
        ).toBeGreaterThanOrEqual(2);
        for (const row of note?.comparison?.rows ?? []) {
          expect(row, `${topicId} comparison row`).toHaveLength(cols);
          for (const cell of row) {
            expect(cell.trim().length, `${topicId} comparison cell`).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("first-wave entry notes resolve to existing KACTL entries with complete Portuguese fields", () => {
    const keys = Object.keys(KACTL_ENTRY_NOTES);
    expect([...keys].sort()).toEqual([...FIRST_WAVE_ENTRY_KEYS].sort());

    for (const key of keys) {
      const parts = key.split("/");
      expect(parts, key).toHaveLength(2);
      const [topic, id] = parts as [string, string];
      expect(topic.length, key).toBeGreaterThan(0);
      expect(id.length, key).toBeGreaterThan(0);

      const entry = findEntry(KACTL_DATA, topic, id);
      expect(entry, `missing KACTL entry for ${key}`).not.toBeNull();

      const note = kactlEntryNote(topic, id);
      expect(note, key).toBeDefined();
      expect(note?.when?.trim().length ?? 0, `${key}.when`).toBeGreaterThan(0);
      expect(note?.explain?.trim().length ?? 0, `${key}.explain`).toBeGreaterThan(0);
      expect(Array.isArray(note?.pitfalls), `${key}.pitfalls`).toBe(true);
      expect(note?.pitfalls?.length ?? 0, `${key}.pitfalls`).toBeGreaterThanOrEqual(1);
      for (const pitfall of note?.pitfalls ?? []) {
        expect(pitfall.trim().length, `${key} pitfall`).toBeGreaterThan(0);
      }
    }
  });

  it("entry note visuals cover annotated, steps and diagram formats with valid layouts", () => {
    const entries = Object.entries(KACTL_ENTRY_NOTES);
    expect(entries.length).toBe(31);

    const withVisuals = entries.filter(([, note]) => (note.visuals?.length ?? 0) > 0);
    expect(withVisuals.length).toBeGreaterThanOrEqual(12);

    const visualKinds = new Set<string>();
    const diagramTypes = new Set<string>();

    for (const [key, note] of withVisuals) {
      for (const block of note.visuals ?? []) {
        const label = `${key} (${block.title})`;
        expect(block.title.trim().length, label).toBeGreaterThan(0);
        visualKinds.add(block.kind);

        if (block.kind === "annotated") {
          expect(block.rows.length, label).toBeGreaterThan(0);
          for (const row of block.rows) {
            expect(row.code.trim().length, `${label} code`).toBeGreaterThan(0);
            expect(row.note.trim().length, `${label} note`).toBeGreaterThan(0);
          }
        } else if (block.kind === "steps") {
          expect(block.columns.length, label).toBeGreaterThan(0);
          expect(block.rows.length, label).toBeGreaterThan(0);
          for (const row of block.rows) {
            expect(row.cells, label).toHaveLength(block.columns.length);
          }
        } else {
          diagramTypes.add(block.diagram.type);
          const layout = layoutDiagram(block.diagram);
          expectValidDiagramLayout(layout, label);
          expectOnlyThemeTokens(layout.shapes, label);
        }
      }
    }

    expect(visualKinds.has("annotated")).toBe(true);
    expect(visualKinds.has("steps")).toBe(true);
    expect(visualKinds.has("diagram")).toBe(true);
    expect(diagramTypes.has("tree")).toBe(true);
    expect(diagramTypes.has("range")).toBe(true);
    expect(diagramTypes.has("bitmask")).toBe(true);
    expect(diagramTypes.has("memory")).toBe(true);
  });
});
