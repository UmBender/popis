import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { entriesOf, sectionsOf } from "../langs";
import type { Entry, Section, VisualBlock } from "../model";
import { layoutDiagram, type DiagramLayout, type SvgPrimitive } from "../visualLayout";

// T104 AC-1..AC-5: editorial metadata, WF/compiler notes, declarative visuals and example integrity
// for the six remaining C++ reference topics (bits, math, random, pb_ds, gnu, extras).

const T104_TOPICS = ["bits", "math", "random", "pb_ds", "gnu", "extras"] as const;
const T104_TOPIC_SET = new Set<string>(T104_TOPICS);

const SECTIONS = sectionsOf("cpp");
const sectionById = new Map<string, Section>(SECTIONS.map((s) => [s.id, s]));

const ENTRIES = entriesOf("cpp");
const T104_ENTRIES: readonly Entry[] = ENTRIES.filter((e) => T104_TOPIC_SET.has(e.section));
const entryById = new Map<string, Entry>(T104_ENTRIES.map((e) => [e.id, e]));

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
      expect(color, `${label}: literal color forbidden (${color})`).not.toMatch(/#|rgb\(|hsl\(/i);
      const match = tokenPattern.exec(color);
      expect(match, `${label}: expected CSS var() token, got ${color}`).not.toBeNull();
      const token = match?.[1] ?? "";
      expect(THEME_TOKENS.has(token), `${label}: unknown theme token ${token}`).toBe(true);
    }
  }
}

function expectLayoutWithinBounds(layout: DiagramLayout, label: string): void {
  expect(layout.width, label).toBeGreaterThan(0);
  expect(layout.height, label).toBeGreaterThan(0);
  expect(layout.viewBox, label).toBe(`0 0 ${String(layout.width)} ${String(layout.height)}`);
  expect(layout.ariaLabel.trim().length, label).toBeGreaterThan(0);
  expect(layout.shapes.length, label).toBeGreaterThan(0);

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

function validateVisualBlock(block: VisualBlock, label: string): void {
  expectTrimmedNonEmpty(block.title, `${label} title`);
  if (block.caption !== undefined) {
    expectTrimmedNonEmpty(block.caption, `${label} caption`);
  }

  if (block.kind === "annotated") {
    expect(block.rows.length, `${label} annotated rows`).toBeGreaterThan(0);
    for (const [idx, row] of block.rows.entries()) {
      expect(row.code.trim().length, `${label} row ${String(idx)} code`).toBeGreaterThan(0);
      expectTrimmedNonEmpty(row.note, `${label} row ${String(idx)} note`);
    }
    return;
  }

  if (block.kind === "steps") {
    expect(block.columns.length, `${label} steps columns`).toBeGreaterThan(0);
    for (const [cIdx, col] of block.columns.entries()) {
      expectTrimmedNonEmpty(col, `${label} column ${String(cIdx)}`);
    }
    expect(block.rows.length, `${label} steps rows`).toBeGreaterThan(0);
    for (const [rIdx, row] of block.rows.entries()) {
      expect(row.cells.length, `${label} row ${String(rIdx)} arity`).toBe(block.columns.length);
      for (const [cIdx, cell] of row.cells.entries()) {
        const text = typeof cell === "string" ? cell : cell.text;
        expectTrimmedNonEmpty(text, `${label} row ${String(rIdx)} cell ${String(cIdx)}`);
      }
    }
    return;
  }

  const { diagram } = block;
  if (diagram.type === "bitmask") {
    expect(diagram.rows.length, `${label} bitmask rows`).toBeGreaterThan(0);
    for (const [rIdx, row] of diagram.rows.entries()) {
      expect(row.bits, `${label} bitmask row ${String(rIdx)}`).toMatch(/^[01 ]+$/);
      expect(row.bits.trim().length, `${label} bitmask row ${String(rIdx)}`).toBeGreaterThan(0);
      for (const hi of row.highlight ?? []) {
        expect(Number.isInteger(hi), `${label} highlight integer`).toBe(true);
        expect(hi, `${label} highlight lower bound`).toBeGreaterThanOrEqual(0);
        expect(hi, `${label} highlight upper bound`).toBeLessThan(row.bits.length);
      }
    }
  } else if (diagram.type === "tree") {
    expect(diagram.nodes.length, `${label} tree nodes`).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const node of diagram.nodes) {
      expectTrimmedNonEmpty(node.id, `${label} tree node id`);
      expectTrimmedNonEmpty(node.label, `${label} tree node label`);
      expect(ids.has(node.id), `${label} duplicate tree node id ${node.id}`).toBe(false);
      ids.add(node.id);
    }
    for (const node of diagram.nodes) {
      if (node.parent !== undefined) {
        expect(node.parent, `${label} self-parent ${node.id}`).not.toBe(node.id);
        expect(ids.has(node.parent), `${label} missing parent ${node.parent}`).toBe(true);
      }
    }
    for (const edge of diagram.edges ?? []) {
      expect(ids.has(edge.from), `${label} missing edge.from ${edge.from}`).toBe(true);
      expect(ids.has(edge.to), `${label} missing edge.to ${edge.to}`).toBe(true);
    }
  } else if (diagram.type === "memory") {
    expect(diagram.cells.length, `${label} memory cells`).toBeGreaterThan(0);
    const n = diagram.cells.length;
    for (const r of diagram.ranges ?? []) {
      expect(r.from, `${label} memory range.from`).toBeGreaterThanOrEqual(0);
      expect(r.to, `${label} memory range.to >= from`).toBeGreaterThanOrEqual(r.from);
      const maxTo = r.halfOpen === false ? n - 1 : n;
      expect(r.to, `${label} memory range.to <= max`).toBeLessThanOrEqual(maxTo);
    }
    for (const m of diagram.markers ?? []) {
      expect(m.index, `${label} memory marker.index`).toBeGreaterThanOrEqual(0);
      expect(m.index, `${label} memory marker.index <= n`).toBeLessThanOrEqual(n);
    }
  } else if (diagram.type === "range") {
    expect(diagram.items.length, `${label} range items`).toBeGreaterThan(0);
    expect(diagram.ranges.length, `${label} range ranges`).toBeGreaterThan(0);
    const n = diagram.items.length;
    for (const r of diagram.ranges) {
      expect(r.from, `${label} range.from`).toBeGreaterThanOrEqual(0);
      expect(r.to, `${label} range.to >= from`).toBeGreaterThanOrEqual(r.from);
      const maxTo = r.halfOpen === false ? n - 1 : n;
      expect(r.to, `${label} range.to <= max`).toBeLessThanOrEqual(maxTo);
    }
    for (const m of diagram.markers ?? []) {
      expect(m.index, `${label} range marker.index`).toBeGreaterThanOrEqual(0);
      expect(m.index, `${label} range marker.index <= n`).toBeLessThanOrEqual(n);
    }
  } else if (diagram.type === "sequence") {
    expect(diagram.items.length, `${label} sequence items`).toBeGreaterThan(0);
  } else if (diagram.type === "graph") {
    expect(diagram.nodes.length, `${label} graph nodes`).toBeGreaterThan(0);
    const ids = new Set(diagram.nodes.map((n) => n.id));
    for (const edge of diagram.edges) {
      expect(ids.has(edge.from) && ids.has(edge.to), `${label} graph edge ends`).toBe(true);
    }
  }

  const first = layoutDiagram(diagram);
  const second = layoutDiagram(diagram);
  expect(first, `${label} deterministic layout`).toEqual(second);
  expectLayoutWithinBounds(first, label);
  expectOnlyThemeTokens(first.shapes, label);
}

describe("T104 C++ extra topics editorial metadata and visuals", () => {
  it("T104 topics provide editorial summary, intro and comparison tables", () => {
    for (const topicId of T104_TOPICS) {
      const section = sectionById.get(topicId);
      expect(section, topicId).toBeDefined();

      expectTrimmedNonEmpty(section?.summary, `${topicId}.summary`);
      expect(section?.summary, `${topicId}.summary single-line`).not.toContain("\n");

      expectTrimmedNonEmpty(section?.intro, `${topicId}.intro`);
      expect(section?.intro, `${topicId}.intro single-paragraph`).not.toContain("\n");

      const table = section?.comparison;
      expect(table, `${topicId}.comparison`).toBeDefined();
      if (table?.caption !== undefined) {
        expectTrimmedNonEmpty(table.caption, `${topicId}.comparison.caption`);
      }
      expect(table?.head.length ?? 0, `${topicId}.comparison.head`).toBeGreaterThanOrEqual(2);
      for (const [hIdx, header] of (table?.head ?? []).entries()) {
        expectTrimmedNonEmpty(header, `${topicId}.comparison.head[${String(hIdx)}]`);
      }
      expect(table?.rows.length ?? 0, `${topicId}.comparison.rows`).toBeGreaterThanOrEqual(3);
      for (const [rIdx, row] of (table?.rows ?? []).entries()) {
        expect(row.length, `${topicId}.comparison.rows[${String(rIdx)}]`).toBe(
          table?.head.length ?? 0,
        );
        for (const [cIdx, cell] of row.entries()) {
          expectTrimmedNonEmpty(
            cell,
            `${topicId}.comparison.rows[${String(rIdx)}][${String(cIdx)}]`,
          );
        }
      }
    }
  });

  it("T104 topic intros include explicit World Finals and compiler availability notes", () => {
    const pbdsIntro = sectionById.get("pb_ds")?.intro ?? "";
    expect(pbdsIntro, "pb_ds mentions GCC/libstdc++").toMatch(/gcc|libstdc\+\+/i);
    expect(pbdsIntro, "pb_ds mentions non-standard/extension").toMatch(
      /n[ãa]o [ée] .*padr[ãa]o|n[ãa]o[- ]padr[ãa]o|extens[ãa]o|espec[ií]fic/i,
    );
    expect(pbdsIntro, "pb_ds mentions World Finals availability").toMatch(/world finals|\bwf\b/i);

    const gnuIntro = sectionById.get("gnu")?.intro ?? "";
    expect(gnuIntro, "gnu mentions GCC").toMatch(/gcc/i);
    expect(gnuIntro, "gnu mentions extension namespaces/builtins").toMatch(
      /__gnu_cxx|__builtin|#pragma/i,
    );
    expect(gnuIntro, "gnu mentions compiler/judge dependence").toMatch(
      /compilador|juiz|world finals|\bwf\b/i,
    );

    const extrasIntro = sectionById.get("extras")?.intro ?? "";
    expect(extrasIntro, "extras mentions local debug tools").toMatch(
      /_GLIBCXX_DEBUG|fsanitize|dbg/i,
    );
    expect(extrasIntro, "extras clarifies local-only usage").toMatch(/loca(?:l|is)/i);
    expect(extrasIntro, "extras mentions C++23 features").toMatch(/c\+\+23/i);
    expect(extrasIntro, "extras mentions views::enumerate/zip").toMatch(
      /views::enumerate|views::zip/i,
    );
    expect(extrasIntro, "extras mentions World Finals unavailability").toMatch(
      /world finals|\bwf\b/i,
    );
  });

  it("key T104 entries carry declarative visuals across diagram, steps and annotated formats", () => {
    const expectedBitmaskIds = [
      "submasks",
      "bit_ops",
      "clz",
      "ctz",
      "bit_ceil_floor",
      "rotl_rotr",
      "bitset_find_first",
    ] as const;
    for (const id of expectedBitmaskIds) {
      const entry = entryById.get(id);
      expect(entry, id).toBeDefined();
      const blocks = entry?.visuals ?? [];
      expect(blocks.length, `${id} visuals`).toBeGreaterThan(0);
      expect(
        blocks.some((b) => b.kind === "diagram" && b.diagram.type === "bitmask"),
        `${id} bitmask diagram`,
      ).toBe(true);
    }

    const submasksBlocks = entryById.get("submasks")?.visuals ?? [];
    expect(
      submasksBlocks.some((b) => b.kind === "steps"),
      "submasks steps",
    ).toBe(true);

    const expectedStepsIds = [
      "powmod",
      "mod_negative",
      "ceil_div",
      "isqrt",
      "ordered_multiset",
      "pbds_split_join",
    ] as const;
    for (const id of expectedStepsIds) {
      const entry = entryById.get(id);
      expect(entry, id).toBeDefined();
      const blocks = entry?.visuals ?? [];
      expect(blocks.length, `${id} visuals`).toBeGreaterThan(0);
      expect(
        blocks.some((b) => b.kind === "steps"),
        `${id} steps`,
      ).toBe(true);
    }

    const expectedAnnotatedIds = [
      "midpoint",
      "uniform_int_distribution",
      "time_cutoff",
      "gp_hash_table_hash",
      "print_int128",
      "builtin_overflow",
      "glibcxx_debug",
      "fsanitize",
      "dbg_macro",
      "lambda_rec",
      "views_enumerate",
      "views_zip",
    ] as const;
    for (const id of expectedAnnotatedIds) {
      const entry = entryById.get(id);
      expect(entry, id).toBeDefined();
      const blocks = entry?.visuals ?? [];
      expect(blocks.length, `${id} visuals`).toBeGreaterThan(0);
      expect(
        blocks.some((b) => b.kind === "annotated"),
        `${id} annotated`,
      ).toBe(true);
    }

    const orderedSetBlocks = entryById.get("ordered_set")?.visuals ?? [];
    expect(
      orderedSetBlocks.some((b) => b.kind === "diagram" && b.diagram.type === "tree"),
      "ordered_set tree diagram",
    ).toBe(true);

    const gpHashBlocks = entryById.get("gp_hash_table")?.visuals ?? [];
    expect(
      gpHashBlocks.some((b) => b.kind === "diagram" && b.diagram.type === "memory"),
      "gp_hash_table memory diagram",
    ).toBe(true);

    const ropeBlocks = entryById.get("rope")?.visuals ?? [];
    expect(
      ropeBlocks.some(
        (b) => (b.kind === "diagram" && b.diagram.type === "sequence") || b.kind === "steps",
      ),
      "rope sequence diagram or steps",
    ).toBe(true);

    const allBlocks = T104_ENTRIES.flatMap((e) => e.visuals ?? []);
    const kinds = new Set(allBlocks.map((b) => b.kind));
    expect(kinds.has("diagram"), "T104 includes diagram").toBe(true);
    expect(kinds.has("steps"), "T104 includes steps").toBe(true);
    expect(kinds.has("annotated"), "T104 includes annotated").toBe(true);

    const diagramTypes = new Set(
      allBlocks
        .filter((b): b is Extract<VisualBlock, { kind: "diagram" }> => b.kind === "diagram")
        .map((b) => b.diagram.type),
    );
    expect(diagramTypes.has("bitmask"), "T104 includes bitmask").toBe(true);
    expect(diagramTypes.has("tree"), "T104 includes tree").toBe(true);
    expect(diagramTypes.has("memory"), "T104 includes memory").toBe(true);
  });

  it("every T104 visual block has valid structure and produces deterministic token-only diagram layouts", () => {
    let totalBlocks = 0;
    for (const entry of T104_ENTRIES) {
      for (const [idx, block] of (entry.visuals ?? []).entries()) {
        totalBlocks += 1;
        validateVisualBlock(block, `${entry.section}/${entry.id}#${String(idx)}`);
      }
    }
    expect(totalBlocks, "T104 must define visual blocks").toBeGreaterThan(0);
  });

  it("T104 example annotations match code snippets and preserve all model/oracle invariants", () => {
    expect(T104_ENTRIES.length).toBeGreaterThan(0);
    for (const entry of T104_ENTRIES) {
      const ref = `${entry.section}/${entry.id}`;
      expectTrimmedNonEmpty(entry.when, `${ref}.when`);
      expectTrimmedNonEmpty(entry.explain, `${ref}.explain`);
      expect(entry.examples.length, `${ref}.examples`).toBeGreaterThanOrEqual(1);
      expect(entry.pitfalls.length, `${ref}.pitfalls`).toBeGreaterThanOrEqual(1);
      for (const [pIdx, pitfall] of entry.pitfalls.entries()) {
        expectTrimmedNonEmpty(pitfall, `${ref}.pitfalls[${String(pIdx)}]`);
      }
      for (const [exIdx, ex] of entry.examples.entries()) {
        const exRef = `${ref}.examples[${String(exIdx)}]`;
        if (ex.explain !== undefined) {
          expectTrimmedNonEmpty(ex.explain, `${exRef}.explain`);
        }
        if (ex.annotations !== undefined) {
          expect(ex.annotations.length, `${exRef}.annotations`).toBeGreaterThan(0);
          for (const [aIdx, ann] of ex.annotations.entries()) {
            expect(
              ann.code.trim().length,
              `${exRef}.annotations[${String(aIdx)}].code`,
            ).toBeGreaterThan(0);
            expectTrimmedNonEmpty(ann.note, `${exRef}.annotations[${String(aIdx)}].note`);
            expect(ex.code, `${exRef}.annotations[${String(aIdx)}] snippet`).toContain(ann.code);
          }
        }
      }
    }
  });
});
