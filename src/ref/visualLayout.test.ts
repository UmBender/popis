import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { VisualBlock as ModelVisualBlock } from "./model";
import type {
  AnnotatedVisualBlock,
  DiagramSpec,
  DiagramVisualBlock,
  StepsVisualBlock,
  VisualBlock,
} from "./visual";
import { layoutDiagram, type DiagramLayout, type SvgPrimitive } from "./visualLayout";

// T102 AC-1 & AC-2: pure visual block types and deterministic SVG layout geometry
// using only Kanagawa Dragon CSS tokens from src/ui/theme.css.

const THEME_TOKENS = new Set(
  Array.from(
    readFileSync(resolve(process.cwd(), "src/ui/theme.css"), "utf8").matchAll(/(--[a-z-]+)\s*:/g),
    (m) => m[1] ?? "",
  ),
);

function expectOnlyThemeTokens(shapes: readonly SvgPrimitive[]): void {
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
      expect(match, `unexpected color literal: ${color}`).not.toBeNull();
      const token = match?.[1] ?? "";
      expect(THEME_TOKENS.has(token), `unknown theme token: ${token}`).toBe(true);
    }
  }
}

function expectWithinBounds(layout: DiagramLayout): void {
  expect(layout.width).toBeGreaterThan(0);
  expect(layout.height).toBeGreaterThan(0);
  expect(layout.viewBox).toBe(`0 0 ${String(layout.width)} ${String(layout.height)}`);
  expect(layout.ariaLabel.trim().length).toBeGreaterThan(0);

  for (const shape of layout.shapes) {
    if (shape.kind === "rect") {
      expect(shape.x).toBeGreaterThanOrEqual(0);
      expect(shape.y).toBeGreaterThanOrEqual(0);
      expect(shape.width).toBeGreaterThan(0);
      expect(shape.height).toBeGreaterThan(0);
      expect(shape.x + shape.width).toBeLessThanOrEqual(layout.width);
      expect(shape.y + shape.height).toBeLessThanOrEqual(layout.height);
    } else if (shape.kind === "circle") {
      expect(shape.r).toBeGreaterThan(0);
      expect(shape.cx - shape.r).toBeGreaterThanOrEqual(0);
      expect(shape.cy - shape.r).toBeGreaterThanOrEqual(0);
      expect(shape.cx + shape.r).toBeLessThanOrEqual(layout.width);
      expect(shape.cy + shape.r).toBeLessThanOrEqual(layout.height);
    } else if (shape.kind === "line") {
      expect(shape.x1).toBeGreaterThanOrEqual(0);
      expect(shape.x1).toBeLessThanOrEqual(layout.width);
      expect(shape.x2).toBeGreaterThanOrEqual(0);
      expect(shape.x2).toBeLessThanOrEqual(layout.width);
      expect(shape.y1).toBeGreaterThanOrEqual(0);
      expect(shape.y1).toBeLessThanOrEqual(layout.height);
      expect(shape.y2).toBeGreaterThanOrEqual(0);
      expect(shape.y2).toBeLessThanOrEqual(layout.height);
    } else {
      expect(shape.x).toBeGreaterThanOrEqual(0);
      expect(shape.x).toBeLessThanOrEqual(layout.width);
      expect(shape.y).toBeGreaterThanOrEqual(0);
      expect(shape.y).toBeLessThanOrEqual(layout.height);
      expect(shape.text.length).toBeGreaterThan(0);
    }
  }
}

describe("visual types and layoutDiagram", () => {
  it("pure visual types cover annotated, steps and all diagram specs", () => {
    const annotated: AnnotatedVisualBlock = {
      kind: "annotated",
      title: "Código anotado",
      caption: "Linha por linha",
      lang: "cpp",
      rows: [
        { code: "v.push_back(9);", note: "Insere ao final." },
        { code: "4 9", note: "Tamanho e último elemento.", kind: "output" },
      ],
    };
    const steps: StepsVisualBlock = {
      kind: "steps",
      title: "Passo a passo",
      columns: ["Operação", "Estado"],
      rows: [{ cells: ["init", { text: "[0, 2]", code: true, tone: "correct" }] }],
    };
    const specs: readonly DiagramSpec[] = [
      {
        type: "memory",
        cells: [
          { value: "2", label: "0", state: "used" },
          { value: "livre", state: "free" },
        ],
        ranges: [{ from: 0, to: 1, label: "size() = 1", tone: "correct" }],
        markers: [{ index: 1, label: "end()", tone: "accent" }],
      },
      {
        type: "range",
        items: ["1", "3", "3", "7"],
        ranges: [{ from: 1, to: 3, label: "[first, last)", halfOpen: true, tone: "accent" }],
        markers: [{ index: 1, label: "it", tone: "correct", position: "bottom" }],
      },
      {
        type: "sequence",
        mode: "deque",
        items: ["2", "5", "9"],
        ops: [
          { label: "push_front", side: "front", tone: "accent" },
          { label: "pop_back", side: "back", tone: "warning" },
        ],
      },
      {
        type: "tree",
        nodes: [
          { id: "1", label: "9", tone: "accent" },
          { id: "2", label: "5", parent: "1", side: "left" },
          { id: "3", label: "7", parent: "1", side: "right", note: "folha" },
        ],
        edges: [{ from: "2", to: "3", label: "irmão", dashed: true, tone: "muted" }],
      },
      {
        type: "bitmask",
        rows: [{ label: "mask", bits: "1010", highlight: [1, 3], tone: "accent" }],
        showIndices: true,
      },
    ];
    const diagrams: readonly DiagramVisualBlock[] = specs.map((diagram, idx) => ({
      kind: "diagram",
      title: `Diagrama ${String(idx)}`,
      diagram,
    }));
    const blocks: readonly VisualBlock[] = [annotated, steps, ...diagrams];
    const reexported: readonly ModelVisualBlock[] = blocks;
    expect(reexported).toHaveLength(7);
  });

  it("layoutDiagram computes bounded memory layout for used and free cells", () => {
    const layout = layoutDiagram({
      type: "memory",
      cells: [
        { value: "0", label: "[0]", state: "used" },
        { value: "2", label: "[1]", state: "active" },
        { value: "5", label: "[2]", state: "warning" },
        { value: "!", label: "[3]", state: "wrong" },
        { value: "livre", state: "free" },
        { value: "livre", state: "free" },
      ],
      ranges: [
        { from: 0, to: 4, label: "size() = 4", tone: "correct", position: "bottom" },
        { from: 0, to: 6, label: "capacity() = 6", tone: "accent", position: "top" },
      ],
      markers: [{ index: 4, label: "end()", tone: "warning", position: "top" }],
    });

    expectWithinBounds(layout);
    expectOnlyThemeTokens(layout.shapes);

    const rects = layout.shapes.filter((s) => s.kind === "rect");
    expect(rects).toHaveLength(6);
    // Free cells use dashed stroke.
    expect(rects.filter((r) => r.strokeDasharray !== undefined)).toHaveLength(2);
    // Cell x-coordinates strictly increase from left to right.
    for (let i = 1; i < rects.length; i += 1) {
      expect(rects[i]!.x).toBeGreaterThan(rects[i - 1]!.x);
    }

    const texts = layout.shapes.filter((s) => s.kind === "text").map((s) => s.text);
    expect(texts).toContain("size() = 4");
    expect(texts).toContain("capacity() = 6");
    expect(texts).toContain("end()");
    expect(layout.shapes.some((s) => s.kind === "line" && s.arrowEnd === true)).toBe(true);
  });

  it("layoutDiagram computes half-open [begin, end) ranges and end markers", () => {
    const layout = layoutDiagram({
      type: "range",
      items: ["1", "3", "3", "7", "9"],
      ranges: [
        { from: 0, to: 5, label: "[begin, end)", halfOpen: true, tone: "accent", position: "top" },
        { from: 1, to: 3, label: "equal_range", tone: "correct", position: "bottom" },
      ],
      markers: [
        { index: 1, label: "lower", tone: "correct", position: "bottom" },
        { index: 5, label: "end()", tone: "muted", position: "top" },
      ],
    });

    expectWithinBounds(layout);
    expectOnlyThemeTokens(layout.shapes);

    const rects = layout.shapes.filter((s) => s.kind === "rect");
    expect(rects).toHaveLength(5);
    const lines = layout.shapes.filter((s) => s.kind === "line");
    expect(lines.length).toBeGreaterThanOrEqual(4);
    expect(lines.some((l) => l.arrowEnd === true)).toBe(true);

    // End marker at index === items.length stays inside the viewBox.
    const texts = layout.shapes.filter((s) => s.kind === "text");
    const endLabel = texts.find((t) => t.text === "end()");
    expect(endLabel).toBeDefined();
    expect(endLabel!.x).toBeLessThanOrEqual(layout.width);
  });

  it("layoutDiagram computes stack, queue and deque sequence layouts", () => {
    const stack = layoutDiagram({
      type: "sequence",
      mode: "stack",
      items: ["10", "20", "30"],
      ops: [{ label: "push / pop", side: "top", tone: "accent" }],
    });
    const queue = layoutDiagram({
      type: "sequence",
      mode: "queue",
      items: ["A", "B", "C"],
      ops: ["pop_front", "push_back"],
    });
    const deque = layoutDiagram({
      type: "sequence",
      mode: "deque",
      items: ["4", "7"],
      ops: [
        { label: "push_front", side: "front", tone: "correct" },
        { label: "push_back", side: "back", tone: "accent" },
      ],
    });

    for (const layout of [stack, queue, deque]) {
      expectWithinBounds(layout);
      expectOnlyThemeTokens(layout.shapes);
      expect(layout.shapes.some((s) => s.kind === "line" && s.arrowEnd === true)).toBe(true);
    }

    // Stack arranges items vertically (top item has smaller y than bottom item).
    const stackRects = stack.shapes.filter((s) => s.kind === "rect");
    expect(stackRects).toHaveLength(3);
    expect(stackRects[0]!.y).not.toBe(stackRects[1]!.y);

    // Queue and deque arrange items horizontally.
    const queueRects = queue.shapes.filter((s) => s.kind === "rect");
    expect(queueRects).toHaveLength(3);
    expect(queueRects[0]!.x).toBeLessThan(queueRects[1]!.x);
    expect(queueRects[1]!.x).toBeLessThan(queueRects[2]!.x);
  });

  it("layoutDiagram computes deterministic tree and heap node positions with edges", () => {
    const spec: DiagramSpec = {
      type: "tree",
      nodes: [
        { id: "r", label: "9", tone: "accent", note: "raiz" },
        { id: "l", label: "5", parent: "r", side: "left", tone: "correct" },
        { id: "rg", label: "7", parent: "r", side: "right" },
        { id: "ll", label: "2", parent: "l", side: "left" },
      ],
      edges: [{ from: "ll", to: "rg", label: "salto", dashed: true, tone: "warning" }],
    };

    const first = layoutDiagram(spec);
    const second = layoutDiagram(spec);
    expect(first).toEqual(second);

    expectWithinBounds(first);
    expectOnlyThemeTokens(first.shapes);

    const circles = first.shapes.filter((s) => s.kind === "circle");
    expect(circles).toHaveLength(4);
    // Root is above its children, and left child is to the left of right child.
    expect(circles[0]!.cy).toBeLessThan(circles[1]!.cy);
    expect(circles[1]!.cx).toBeLessThan(circles[2]!.cx);

    const lines = first.shapes.filter((s) => s.kind === "line");
    expect(lines.length).toBeGreaterThanOrEqual(4);
    expect(lines.some((l) => l.strokeDasharray !== undefined)).toBe(true);
    expect(first.shapes.some((s) => s.kind === "text" && s.text === "salto")).toBe(true);
  });

  it("layoutDiagram computes aligned MSB-to-LSB bitmask rows", () => {
    const layout = layoutDiagram({
      type: "bitmask",
      rows: [
        { label: "a", bits: "1010", highlight: [1, 3], tone: "accent" },
        { label: "b", bits: "110", highlight: [1], tone: "correct" },
      ],
      showIndices: true,
    });

    expectWithinBounds(layout);
    expectOnlyThemeTokens(layout.shapes);

    // Total 4 + 3 = 7 bit cells, right-aligned (LSB in the same column).
    const rects = layout.shapes.filter((s) => s.kind === "rect");
    expect(rects).toHaveLength(7);
    const row0Rightmost = rects[3]!;
    const row1Rightmost = rects[6]!;
    expect(row0Rightmost.x).toBe(row1Rightmost.x);
    expect(row0Rightmost.y).toBeLessThan(row1Rightmost.y);

    // Indices 3, 2, 1, 0 appear from MSB to LSB.
    const texts = layout.shapes.filter((s) => s.kind === "text");
    const indexTexts = ["3", "2", "1", "0"].map((idx) => texts.find((t) => t.text === idx));
    for (const item of indexTexts) expect(item).toBeDefined();
    expect(indexTexts[0]!.x).toBeLessThan(indexTexts[1]!.x);
    expect(indexTexts[1]!.x).toBeLessThan(indexTexts[2]!.x);
    expect(indexTexts[2]!.x).toBeLessThan(indexTexts[3]!.x);
  });

  it("layoutDiagram handles empty collections and emits only Kanagawa Dragon CSS tokens", () => {
    const empties: readonly DiagramSpec[] = [
      { type: "memory", cells: [] },
      { type: "range", items: [], ranges: [] },
      { type: "sequence", mode: "queue", items: [] },
      { type: "tree", nodes: [] },
      { type: "bitmask", rows: [], showIndices: true },
    ];

    for (const spec of empties) {
      const layout = layoutDiagram(spec);
      expectWithinBounds(layout);
      expectOnlyThemeTokens(layout.shapes);
    }
  });

  it("layoutDiagram handles closed/empty ranges, unlabeled cells and markerless bands", () => {
    const layout = layoutDiagram({
      type: "memory",
      cells: [{ value: "" }, { value: "42" }],
      ranges: [
        { from: 0, to: 1, label: "closed", halfOpen: false },
        { from: 1, to: 1, label: "" },
      ],
    });
    expectWithinBounds(layout);
    expectOnlyThemeTokens(layout.shapes);
    expect(layout.shapes.some((s) => s.kind === "text" && s.text === "closed")).toBe(true);
  });

  it("layoutDiagram handles default, multi-op, bottom-op and ambiguous sequence ops", () => {
    const stackDefault = layoutDiagram({ type: "sequence", mode: "stack", items: ["1"] });
    const stackBottomOnly = layoutDiagram({
      type: "sequence",
      mode: "stack",
      items: ["1", "2"],
      ops: [{ label: "base", side: "bottom" }],
    });
    const stackMulti = layoutDiagram({
      type: "sequence",
      mode: "stack",
      items: ["1", "2"],
      ops: ["push", { label: "pop" }, { label: "base", side: "bottom", tone: "muted" }],
    });
    const queueDefault = layoutDiagram({ type: "sequence", mode: "queue", items: ["A", "B"] });
    const dequeAmbiguous = layoutDiagram({
      type: "sequence",
      mode: "deque",
      items: ["X", "Y"],
      ops: ["op0", "op1", { label: "peek" }],
    });

    for (const layout of [
      stackDefault,
      stackBottomOnly,
      stackMulti,
      queueDefault,
      dequeAmbiguous,
    ]) {
      expectWithinBounds(layout);
      expectOnlyThemeTokens(layout.shapes);
    }
  });

  it("layoutDiagram handles single-node, neutral-children, cyclic and dangling tree inputs", () => {
    const single = layoutDiagram({
      type: "tree",
      nodes: [{ id: "only", label: "1" }],
    });
    const neutralAndRight = layoutDiagram({
      type: "tree",
      nodes: [
        { id: "r", label: "r" },
        { id: "n1", label: "n1", parent: "r" },
        { id: "n2", label: "n2", parent: "r", side: "right" },
        { id: "c1", label: "c1", parent: "n1" },
        { id: "c2", label: "c2", parent: "n1" },
      ],
    });
    const cyclicAndDangling = layoutDiagram({
      type: "tree",
      nodes: [
        { id: "a", label: "a", parent: "b" },
        { id: "b", label: "b", parent: "a" },
        { id: "orphan", label: "o", parent: "missing" },
      ],
      edges: [
        { from: "a", to: "a", dashed: false },
        { from: "missing", to: "a" },
        { from: "a", to: "missing" },
      ],
    });

    for (const layout of [single, neutralAndRight, cyclicAndDangling]) {
      expectWithinBounds(layout);
      expectOnlyThemeTokens(layout.shapes);
    }
  });

  it("layoutDiagram handles unlabeled bitmask rows without indices or highlights", () => {
    const layout = layoutDiagram({
      type: "bitmask",
      rows: [{ bits: "0101" }],
      showIndices: false,
    });
    expectWithinBounds(layout);
    expectOnlyThemeTokens(layout.shapes);
    expect(layout.shapes.filter((s) => s.kind === "rect")).toHaveLength(4);
  });
});

describe("T147 AC-3 graph diagram layout", () => {
  const circles = (layout: DiagramLayout) => layout.shapes.filter((s) => s.kind === "circle");
  const lines = (layout: DiagramLayout) => layout.shapes.filter((s) => s.kind === "line");
  const texts = (layout: DiagramLayout) => layout.shapes.filter((s) => s.kind === "text");

  const node = (id: string, x: number, y: number) => ({ id, label: id, x, y });

  it("T147 AC-3 graph nodes sit at their explicit grid coordinates", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [node("a", 0, 0), node("b", 1, 0), node("c", 2, 0), node("d", 0, 1)],
      edges: [],
    });

    const [a, b, c, d] = circles(layout);
    expect(b!.cx).toBeGreaterThan(a!.cx);
    expect(c!.cx - b!.cx).toBe(b!.cx - a!.cx);
    expect([b!.cy, c!.cy]).toEqual([a!.cy, a!.cy]);
    expect(d!.cx).toBe(a!.cx);
    expect(d!.cy).toBeGreaterThan(a!.cy);
    expect(layout.ariaLabel).toBe("Grafo com 4 nós e 0 arestas");
  });

  it("T147 AC-3 graph edges have an arrow only when directed and stop at the nodes", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [node("a", 0, 0), node("b", 2, 0), node("c", 1, 1)],
      edges: [
        { from: "a", to: "b", directed: true },
        { from: "b", to: "c" },
      ],
    });

    const [directed, undirected] = lines(layout);
    const [a, b] = circles(layout);
    expect(lines(layout)).toHaveLength(2);
    expect(directed!.arrowEnd).toBe(true);
    expect(undirected!.arrowEnd).not.toBe(true);
    expect(directed!.x1).toBeGreaterThanOrEqual(a!.cx + a!.r);
    expect(directed!.x2).toBeLessThanOrEqual(b!.cx - b!.r);
  });

  it("T147 AC-3 graph weights, capacities and tones show with theme tokens", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [{ ...node("s", 0, 0), tone: "correct", note: "d = 0" }, node("t", 2, 0)],
      edges: [{ from: "s", to: "t", directed: true, label: "3/10", tone: "warning" }],
    });

    const [edge] = lines(layout);
    const [s, t] = circles(layout);
    expect(edge!.stroke).toBe("var(--warning)");
    expect(s!.stroke).toBe("var(--correct)");
    expect(t!.stroke).toBe("var(--accent)");
    expect(texts(layout).map((x) => x.text)).toEqual(
      expect.arrayContaining(["s", "t", "3/10", "d = 0"]),
    );
    expectOnlyThemeTokens(layout.shapes);
    expectWithinBounds(layout);
  });

  it("T147 AC-3 graph opposite edges are drawn apart", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [node("a", 0, 0), node("b", 2, 0)],
      edges: [
        { from: "a", to: "b", directed: true, label: "1" },
        { from: "b", to: "a", directed: true, label: "2" },
      ],
    });

    const [there, back] = lines(layout);
    expect(there!.y1).not.toBe(back!.y1);
    const [one, two] = ["1", "2"].map((label) => texts(layout).find((x) => x.text === label));
    expect(Math.abs(one!.y - two!.y)).toBeGreaterThanOrEqual(12);
    expectWithinBounds(layout);
  });

  it("T147 AC-3 graph stays inside the viewBox and ignores loops and unknown endpoints", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [node("a", -1, -1), { ...node("b", 3, 2), note: "nota" }],
      edges: [
        { from: "a", to: "a" },
        { from: "a", to: "missing" },
        { from: "missing", to: "b" },
        { from: "a", to: "b", label: "7" },
      ],
    });

    expect(lines(layout)).toHaveLength(1);
    expectWithinBounds(layout);
  });

  it("T147 AC-3 graph with no nodes shows a placeholder", () => {
    const layout = layoutDiagram({ type: "graph", nodes: [], edges: [] });

    expect(layout.ariaLabel).toBe("Grafo vazio");
    expect(texts(layout).map((x) => x.text)).toEqual(["(grafo vazio)"]);
    expectWithinBounds(layout);
  });

  it("T147 AC-3 graph handles coincident distinct nodes without dividing by zero", () => {
    const layout = layoutDiagram({
      type: "graph",
      nodes: [node("a", 1, 1), node("b", 1, 1)],
      edges: [{ from: "a", to: "b" }],
    });

    expect(lines(layout)).toHaveLength(1);
    expectWithinBounds(layout);
  });
});
