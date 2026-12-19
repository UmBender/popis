import type {
  BitmaskDiagramSpec,
  DiagramMarker,
  DiagramRange,
  DiagramSpec,
  GraphDiagramSpec,
  MemoryCell,
  MemoryDiagramSpec,
  RangeDiagramSpec,
  SequenceDiagramSpec,
  SequenceOp,
  TreeDiagramSpec,
  TreeNode,
  VisualTone,
} from "./visual";

/** Rectangle primitive in a deterministic SVG diagram layout. */
export type SvgRect = {
  readonly kind: "rect";
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly rx?: number;
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth?: number;
  readonly strokeDasharray?: string;
};

/** Line primitive (with optional arrowhead) in a deterministic SVG diagram layout. */
export type SvgLine = {
  readonly kind: "line";
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly stroke: string;
  readonly strokeWidth?: number;
  readonly strokeDasharray?: string;
  readonly arrowEnd?: boolean;
};

/** Circle primitive in a deterministic SVG diagram layout. */
export type SvgCircle = {
  readonly kind: "circle";
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth?: number;
};

/** Text primitive in a deterministic SVG diagram layout. */
export type SvgText = {
  readonly kind: "text";
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly fill: string;
  readonly fontSize?: number;
  readonly fontWeight?: string | number;
  readonly textAnchor?: "start" | "middle" | "end";
  readonly dominantBaseline?: "auto" | "middle" | "central" | "hanging";
  readonly mono?: boolean;
};

/** Supported declarative SVG shape primitives. */
export type SvgPrimitive = SvgRect | SvgLine | SvgCircle | SvgText;

/** Deterministic SVG geometry computed from a DiagramSpec using theme CSS tokens. */
export type DiagramLayout = {
  readonly width: number;
  readonly height: number;
  readonly viewBox: string;
  readonly ariaLabel: string;
  readonly shapes: readonly SvgPrimitive[];
};

const TONE_TOKEN: Readonly<Record<VisualTone, string>> = {
  accent: "var(--accent)",
  correct: "var(--correct)",
  wrong: "var(--wrong)",
  warning: "var(--warning)",
  muted: "var(--muted)",
};

function toneToken(tone: VisualTone | undefined, fallback = "var(--accent)"): string {
  return tone === undefined ? fallback : TONE_TOKEN[tone];
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function pushText(shapes: SvgPrimitive[], shape: SvgText): void {
  if (shape.text.length === 0) return;
  shapes.push(shape);
}

function buildLayout(
  width: number,
  height: number,
  ariaLabel: string,
  shapes: readonly SvgPrimitive[],
): DiagramLayout {
  return {
    width,
    height,
    viewBox: `0 0 ${String(width)} ${String(height)}`,
    ariaLabel,
    shapes,
  };
}

function emptyLayout(ariaLabel: string, placeholder: string): DiagramLayout {
  return buildLayout(240, 60, ariaLabel, [
    {
      kind: "text",
      x: 120,
      y: 30,
      text: placeholder,
      fill: "var(--muted)",
      fontSize: 13,
      textAnchor: "middle",
      dominantBaseline: "central",
    },
  ]);
}

type CellStyle = {
  readonly fill: string;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly strokeDasharray?: string;
  readonly textFill: string;
};

function memoryCellStyle(state: MemoryCell["state"]): CellStyle {
  switch (state) {
    case "free":
      return {
        fill: "var(--surface)",
        stroke: "var(--muted)",
        strokeWidth: 1.5,
        strokeDasharray: "4 4",
        textFill: "var(--muted)",
      };
    case "active":
      return {
        fill: "var(--selection)",
        stroke: "var(--correct)",
        strokeWidth: 2,
        textFill: "var(--selection-text)",
      };
    case "warning":
      return {
        fill: "var(--surface)",
        stroke: "var(--warning)",
        strokeWidth: 2,
        textFill: "var(--warning)",
      };
    case "wrong":
      return {
        fill: "var(--surface)",
        stroke: "var(--wrong)",
        strokeWidth: 2,
        textFill: "var(--wrong)",
      };
    case "used":
    case undefined:
      return {
        fill: "var(--selection)",
        stroke: "var(--accent)",
        strokeWidth: 1.5,
        textFill: "var(--selection-text)",
      };
  }
}

function layoutIndexedCells(
  cells: readonly MemoryCell[],
  ranges: readonly DiagramRange[],
  markers: readonly DiagramMarker[],
  ariaLabel: string,
): DiagramLayout {
  if (cells.length === 0) return emptyLayout(ariaLabel, "(vazio)");

  const padX = 48;
  const cellW = 72;
  const cellH = 44;
  const gap = 6;
  const step = cellW + gap;
  const n = cells.length;
  const width = padX * 2 + n * cellW + (n - 1) * gap;

  const topRanges = ranges.filter((r) => r.position === "top");
  const bottomRanges = ranges.filter((r) => r.position !== "top");
  const topMarkers = markers.filter((m) => m.position !== "bottom");
  const bottomMarkers = markers.filter((m) => m.position === "bottom");
  const hasCellLabels = cells.some((c) => c.label !== undefined && c.label.length > 0);

  const rangeRowH = 26;
  const markerBandH = 38;
  const labelBandH = hasCellLabels ? 18 : 0;
  const padTop = 12;
  const padBottom = 12;

  const topRangesY = padTop;
  const topMarkersY = topRangesY + topRanges.length * rangeRowH;
  const cellY = topMarkersY + (topMarkers.length > 0 ? markerBandH : 0);
  const cellLabelsY = cellY + cellH;
  const bottomMarkersY = cellLabelsY + labelBandH;
  const bottomRangesY = bottomMarkersY + (bottomMarkers.length > 0 ? markerBandH : 0);
  const height = bottomRangesY + bottomRanges.length * rangeRowH + padBottom;

  const shapes: SvgPrimitive[] = [];
  const textPrimitives: SvgText[] = [];

  for (let i = 0; i < n; i += 1) {
    const cell = cells[i]!;
    const x = padX + i * step;
    const style = memoryCellStyle(cell.state);
    shapes.push({
      kind: "rect",
      x,
      y: cellY,
      width: cellW,
      height: cellH,
      rx: 6,
      fill: style.fill,
      stroke: style.stroke,
      strokeWidth: style.strokeWidth,
      ...(style.strokeDasharray !== undefined ? { strokeDasharray: style.strokeDasharray } : {}),
    });
    pushText(textPrimitives, {
      kind: "text",
      x: x + cellW / 2,
      y: cellY + cellH / 2,
      text: cell.value,
      fill: style.textFill,
      fontSize: cell.state === "free" ? 13 : 15,
      textAnchor: "middle",
      dominantBaseline: "central",
      mono: true,
    });
    if (cell.label !== undefined) {
      pushText(textPrimitives, {
        kind: "text",
        x: x + cellW / 2,
        y: cellLabelsY + 11,
        text: cell.label,
        fill: "var(--muted)",
        fontSize: 11,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
    }
  }

  shapes.push(...textPrimitives);

  const emitRange = (range: DiagramRange, rowY: number, isTop: boolean) => {
    const fromIdx = clamp(Math.floor(range.from), 0, n);
    const toRaw = range.halfOpen === false ? range.to + 1 : range.to;
    const toIdx = clamp(Math.floor(toRaw), fromIdx, n);
    const x1 = padX + fromIdx * step;
    const x2 = toIdx > fromIdx ? padX + toIdx * step - gap : Math.min(width - padX, x1 + 8);
    const color = toneToken(range.tone, "var(--accent)");
    const lineY = isTop ? rowY + 20 : rowY + 6;
    const tickY1 = lineY - 4;
    const tickY2 = lineY + 4;
    const labelY = isTop ? rowY + 9 : rowY + 19;

    shapes.push(
      { kind: "line", x1, y1: lineY, x2, y2: lineY, stroke: color, strokeWidth: 2 },
      { kind: "line", x1, y1: tickY1, x2: x1, y2: tickY2, stroke: color, strokeWidth: 2 },
      { kind: "line", x1: x2, y1: tickY1, x2, y2: tickY2, stroke: color, strokeWidth: 2 },
    );
    pushText(shapes, {
      kind: "text",
      x: clamp((x1 + x2) / 2, padX, width - padX),
      y: labelY,
      text: range.label,
      fill: color,
      fontSize: 12,
      textAnchor: "middle",
      dominantBaseline: "central",
      mono: true,
    });
  };

  topRanges.forEach((range, idx) => emitRange(range, topRangesY + idx * rangeRowH, true));
  bottomRanges.forEach((range, idx) => emitRange(range, bottomRangesY + idx * rangeRowH, false));

  const markerX = (index: number): number => {
    const idx = clamp(Math.floor(index), 0, n);
    return idx < n ? padX + idx * step + cellW / 2 : padX + n * step - gap / 2;
  };

  const emitMarkers = (list: readonly DiagramMarker[], bandY: number, isTop: boolean) => {
    for (const marker of list) {
      const mx = markerX(marker.index);
      const color = toneToken(marker.tone, "var(--accent)");
      pushText(shapes, {
        kind: "text",
        x: mx,
        y: isTop ? bandY + 9 : bandY + 31,
        text: marker.label,
        fill: color,
        fontSize: 12,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
      shapes.push({
        kind: "line",
        x1: mx,
        y1: isTop ? bandY + 17 : bandY + 22,
        x2: mx,
        y2: isTop ? cellY - 4 : bandY + 4,
        stroke: color,
        strokeWidth: 1.5,
        arrowEnd: true,
      });
    }
  };

  emitMarkers(topMarkers, topMarkersY, true);
  emitMarkers(bottomMarkers, bottomMarkersY, false);

  return buildLayout(width, height, ariaLabel, shapes);
}

function layoutMemory(spec: MemoryDiagramSpec): DiagramLayout {
  const usedCount = spec.cells.filter((c) => c.state !== "free").length;
  const ariaLabel =
    spec.cells.length === 0
      ? "Memória contígua vazia"
      : `Memória contígua com ${String(spec.cells.length)} posições (${String(usedCount)} ocupadas)`;
  return layoutIndexedCells(spec.cells, spec.ranges ?? [], spec.markers ?? [], ariaLabel);
}

function layoutRange(spec: RangeDiagramSpec): DiagramLayout {
  const cells: MemoryCell[] = spec.items.map((value, idx) => ({
    value,
    label: `[${String(idx)}]`,
    state: "used",
  }));
  const ariaLabel =
    spec.items.length === 0
      ? "Intervalo vazio"
      : `Intervalo sobre ${String(spec.items.length)} elementos`;
  return layoutIndexedCells(cells, spec.ranges, spec.markers ?? [], ariaLabel);
}

type NormalizedOp = {
  readonly label: string;
  readonly side: "front" | "back" | "top" | "bottom";
  readonly tone: VisualTone;
};

function normalizeSequenceOp(
  op: SequenceOp,
  index: number,
  mode: SequenceDiagramSpec["mode"],
): NormalizedOp {
  if (typeof op !== "string") {
    return {
      label: op.label,
      side: op.side ?? (mode === "stack" ? "top" : "front"),
      tone: op.tone ?? "accent",
    };
  }
  if (mode === "stack") {
    return { label: op, side: "top", tone: "accent" };
  }
  const isFront = /front|pop|dequeue|in[ií]cio|esq/i.test(op);
  const isBack = /back|push|enqueue|fim|dir/i.test(op);
  const side =
    isFront && !isBack ? "front" : isBack && !isFront ? "back" : index === 0 ? "front" : "back";
  return { label: op, side, tone: "accent" };
}

function layoutSequence(spec: SequenceDiagramSpec): DiagramLayout {
  const modeLabel = spec.mode === "stack" ? "Pilha" : spec.mode === "queue" ? "Fila" : "Deque";
  const ariaLabel = `${modeLabel} com ${String(spec.items.length)} elementos`;
  if (spec.items.length === 0) return emptyLayout(ariaLabel, "(vazia)");

  const ops = (spec.ops ?? []).map((op, i) => normalizeSequenceOp(op, i, spec.mode));
  const shapes: SvgPrimitive[] = [];
  const n = spec.items.length;

  if (spec.mode === "stack") {
    const cellW = 124;
    const cellH = 38;
    const gap = 6;
    const step = cellH + gap;
    const topOps = ops.filter((o) => o.side !== "bottom");
    const bottomOps = ops.filter((o) => o.side === "bottom");
    const effectiveTopOps: readonly NormalizedOp[] =
      topOps.length > 0 || bottomOps.length > 0
        ? topOps
        : [{ label: "topo", side: "top", tone: "muted" }];

    const padX = 88;
    const width = padX * 2 + cellW;
    const topBand = effectiveTopOps.length > 0 ? 44 : 18;
    const bottomBand = bottomOps.length > 0 ? 44 : 18;
    const stackH = n * cellH + (n - 1) * gap;
    const height = topBand + stackH + bottomBand;
    const cellX = (width - cellW) / 2;

    // Emit from bottom (index 0) to top (index n - 1), placing top at smallest y.
    for (let i = 0; i < n; i += 1) {
      const y = topBand + (n - 1 - i) * step;
      const isTop = i === n - 1;
      shapes.push({
        kind: "rect",
        x: cellX,
        y,
        width: cellW,
        height: cellH,
        rx: 6,
        fill: "var(--selection)",
        stroke: isTop ? "var(--correct)" : "var(--accent)",
        strokeWidth: isTop ? 2 : 1.5,
      });
    }
    for (let i = 0; i < n; i += 1) {
      const y = topBand + (n - 1 - i) * step;
      pushText(shapes, {
        kind: "text",
        x: cellX + cellW / 2,
        y: y + cellH / 2,
        text: spec.items[i]!,
        fill: "var(--selection-text)",
        fontSize: 15,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
    }

    const placeStackOps = (list: readonly NormalizedOp[], isTop: boolean) => {
      list.forEach((op, idx) => {
        const x = list.length === 1 ? width / 2 : padX + ((idx + 1) * cellW) / (list.length + 1);
        const color = toneToken(op.tone);
        pushText(shapes, {
          kind: "text",
          x,
          y: isTop ? 12 : height - 11,
          text: op.label,
          fill: color,
          fontSize: 12,
          textAnchor: "middle",
          dominantBaseline: "central",
          mono: true,
        });
        shapes.push({
          kind: "line",
          x1: x,
          y1: isTop ? 22 : height - 22,
          x2: x,
          y2: isTop ? topBand - 4 : topBand + stackH + 4,
          stroke: color,
          strokeWidth: 1.5,
          arrowEnd: true,
        });
      });
    };

    placeStackOps(effectiveTopOps, true);
    placeStackOps(bottomOps, false);

    return buildLayout(width, height, ariaLabel, shapes);
  }

  // Horizontal queue or deque.
  const cellW = 72;
  const cellH = 44;
  const gap = 6;
  const step = cellW + gap;
  const frontOps = ops.filter((o) => o.side === "front" || o.side === "top");
  const backOps = ops.filter((o) => o.side === "back" || o.side === "bottom");
  const hasSideOps = frontOps.length > 0 || backOps.length > 0;
  const effFront: readonly NormalizedOp[] = hasSideOps
    ? frontOps
    : [{ label: "frente", side: "front", tone: "muted" }];
  const effBack: readonly NormalizedOp[] = hasSideOps
    ? backOps
    : [{ label: "fim", side: "back", tone: "muted" }];

  const sidePad = 132;
  const cellsSpan = n * cellW + (n - 1) * gap;
  const width = sidePad * 2 + cellsSpan;
  const maxSideOps = Math.max(effFront.length, effBack.length, 1);
  const height = Math.max(96, 28 + maxSideOps * 26);
  const cellY = (height - cellH) / 2;

  for (let i = 0; i < n; i += 1) {
    const x = sidePad + i * step;
    shapes.push({
      kind: "rect",
      x,
      y: cellY,
      width: cellW,
      height: cellH,
      rx: 6,
      fill: "var(--selection)",
      stroke:
        i === 0 || (spec.mode === "deque" && i === n - 1) ? "var(--correct)" : "var(--accent)",
      strokeWidth: 1.5,
    });
  }
  for (let i = 0; i < n; i += 1) {
    const x = sidePad + i * step;
    pushText(shapes, {
      kind: "text",
      x: x + cellW / 2,
      y: cellY + cellH / 2,
      text: spec.items[i]!,
      fill: "var(--selection-text)",
      fontSize: 15,
      textAnchor: "middle",
      dominantBaseline: "central",
      mono: true,
    });
  }

  const placeSideOps = (list: readonly NormalizedOp[], isFront: boolean) => {
    const totalH = (list.length - 1) * 24;
    const startY = height / 2 - totalH / 2;
    const dir = isFront ? -1 : 1;
    const edgeX = isFront ? sidePad : sidePad + cellsSpan;
    const xInner = edgeX + dir * 6;
    const xOuter = edgeX + dir * 36;
    const textX = xOuter + dir * 6;
    const anchor = isFront ? "end" : "start";

    list.forEach((op, idx) => {
      const y = startY + idx * 24;
      const color = toneToken(op.tone);
      const isOut = /pop|remove|dequeue|sai/i.test(op.label);
      shapes.push({
        kind: "line",
        x1: isOut ? xInner : xOuter,
        y1: y,
        x2: isOut ? xOuter : xInner,
        y2: y,
        stroke: color,
        strokeWidth: 1.5,
        arrowEnd: true,
      });
      pushText(shapes, {
        kind: "text",
        x: textX,
        y,
        text: op.label,
        fill: color,
        fontSize: 12,
        textAnchor: anchor,
        dominantBaseline: "central",
        mono: true,
      });
    });
  };

  placeSideOps(effFront, true);
  placeSideOps(effBack, false);

  return buildLayout(width, height, ariaLabel, shapes);
}

function shortenSegment(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  trimStart: number,
  trimEnd: number,
): { readonly x1: number; readonly y1: number; readonly x2: number; readonly y2: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist <= trimStart + trimEnd || dist === 0) {
    return { x1, y1, x2, y2 };
  }
  const ux = dx / dist;
  const uy = dy / dist;
  return {
    x1: x1 + ux * trimStart,
    y1: y1 + uy * trimStart,
    x2: x2 - ux * trimEnd,
    y2: y2 - uy * trimEnd,
  };
}

function layoutTree(spec: TreeDiagramSpec): DiagramLayout {
  const ariaLabel =
    spec.nodes.length === 0 ? "Árvore vazia" : `Árvore com ${String(spec.nodes.length)} nós`;
  if (spec.nodes.length === 0) return emptyLayout(ariaLabel, "(árvore vazia)");

  const nodeIds = new Set(spec.nodes.map((n) => n.id));
  const children = new Map<string, TreeNode[]>();
  for (const node of spec.nodes) {
    children.set(node.id, []);
  }
  const roots: TreeNode[] = [];
  for (const node of spec.nodes) {
    if (node.parent !== undefined && node.parent !== node.id && nodeIds.has(node.parent)) {
      children.get(node.parent)!.push(node);
    } else {
      roots.push(node);
    }
  }

  const visited = new Set<string>();
  const coords = new Map<string, { slot: number; depth: number }>();
  let nextSlot = 0;

  const traverse = (node: TreeNode, depth: number) => {
    if (visited.has(node.id)) return;
    visited.add(node.id);

    const kids = children.get(node.id)!;
    const explicitLeft = kids.filter((k) => k.side === "left");
    const explicitRight = kids.filter((k) => k.side === "right");
    const neutral = kids.filter((k) => k.side === undefined);

    let before: TreeNode[];
    let after: TreeNode[];
    if (explicitLeft.length > 0 || explicitRight.length > 0) {
      if (explicitLeft.length === 0 && neutral.length > 0) {
        before = [neutral[0]!];
        after = [...neutral.slice(1), ...explicitRight];
      } else {
        before = explicitLeft;
        after = [...neutral, ...explicitRight];
      }
    } else {
      const split = Math.floor(neutral.length / 2);
      before = neutral.slice(0, split);
      after = neutral.slice(split);
    }

    for (const child of before) traverse(child, depth + 1);
    coords.set(node.id, { slot: nextSlot, depth });
    nextSlot += 1;
    for (const child of after) traverse(child, depth + 1);
  };

  for (const root of roots) traverse(root, 0);
  for (const node of spec.nodes) {
    if (!visited.has(node.id)) traverse(node, 0);
  }

  const r = 20;
  const padX = 52;
  const padTop = 36;
  const slotStep = 64;
  const levelStep = 76;
  const hasNotes = spec.nodes.some((n) => n.note !== undefined && n.note.length > 0);
  const padBottom = hasNotes ? 50 : 36;

  let maxDepth = 0;
  for (const pos of coords.values()) {
    if (pos.depth > maxDepth) maxDepth = pos.depth;
  }

  const count = spec.nodes.length;
  const width = Math.max(200, padX * 2 + Math.max(0, count - 1) * slotStep);
  const height = padTop + maxDepth * levelStep + padBottom;

  const positions = new Map<string, { readonly cx: number; readonly cy: number }>();
  for (const node of spec.nodes) {
    const pos = coords.get(node.id)!;
    const cx = count === 1 ? width / 2 : padX + pos.slot * slotStep;
    const cy = padTop + pos.depth * levelStep;
    positions.set(node.id, { cx, cy });
  }

  const shapes: SvgPrimitive[] = [];

  // Parent-child structural edges.
  for (const node of spec.nodes) {
    if (node.parent === undefined || node.parent === node.id) continue;
    const parentPos = positions.get(node.parent);
    if (parentPos === undefined) continue;
    const childPos = positions.get(node.id)!;
    const seg = shortenSegment(parentPos.cx, parentPos.cy, childPos.cx, childPos.cy, r, r);
    shapes.push({
      kind: "line",
      x1: seg.x1,
      y1: seg.y1,
      x2: seg.x2,
      y2: seg.y2,
      stroke: "var(--muted)",
      strokeWidth: 1.5,
    });
  }

  // Explicit auxiliary edges.
  for (const edge of spec.edges ?? []) {
    const fromPos = positions.get(edge.from);
    const toPos = positions.get(edge.to);
    if (fromPos === undefined || toPos === undefined) continue;
    const color = toneToken(edge.tone, "var(--accent)");
    const seg = shortenSegment(fromPos.cx, fromPos.cy, toPos.cx, toPos.cy, r, r + 2);
    shapes.push({
      kind: "line",
      x1: seg.x1,
      y1: seg.y1,
      x2: seg.x2,
      y2: seg.y2,
      stroke: color,
      strokeWidth: 1.5,
      ...(edge.dashed === true ? { strokeDasharray: "4 4" } : {}),
      arrowEnd: true,
    });
    if (edge.label !== undefined) {
      pushText(shapes, {
        kind: "text",
        x: clamp((seg.x1 + seg.x2) / 2, 20, width - 20),
        y: clamp((seg.y1 + seg.y2) / 2 - 10, 12, height - 12),
        text: edge.label,
        fill: color,
        fontSize: 11,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
    }
  }

  // Emit node circles in declaration order.
  for (const node of spec.nodes) {
    const pos = positions.get(node.id)!;
    const toned = node.tone !== undefined;
    shapes.push({
      kind: "circle",
      cx: pos.cx,
      cy: pos.cy,
      r,
      fill: toned ? "var(--selection)" : "var(--surface)",
      stroke: toneToken(node.tone, "var(--accent)"),
      strokeWidth: toned ? 2 : 1.5,
    });
  }

  // Node labels and notes.
  for (const node of spec.nodes) {
    const pos = positions.get(node.id)!;
    pushText(shapes, {
      kind: "text",
      x: pos.cx,
      y: pos.cy,
      text: node.label,
      fill: node.tone !== undefined ? "var(--selection-text)" : "var(--text)",
      fontSize: 14,
      textAnchor: "middle",
      dominantBaseline: "central",
      mono: true,
    });
    if (node.note !== undefined) {
      pushText(shapes, {
        kind: "text",
        x: pos.cx,
        y: clamp(pos.cy + r + 13, 12, height - 8),
        text: node.note,
        fill: "var(--muted)",
        fontSize: 11,
        textAnchor: "middle",
        dominantBaseline: "central",
      });
    }
  }

  return buildLayout(width, height, ariaLabel, shapes);
}

function layoutBitmask(spec: BitmaskDiagramSpec): DiagramLayout {
  const maxBits = spec.rows.reduce((acc, row) => Math.max(acc, row.bits.length), 0);
  const ariaLabel =
    spec.rows.length === 0 || maxBits === 0
      ? "Máscara de bits vazia"
      : `Máscara de bits com ${String(spec.rows.length)} linhas e até ${String(maxBits)} bits`;
  if (spec.rows.length === 0 || maxBits === 0) return emptyLayout(ariaLabel, "(sem bits)");

  const cellW = 34;
  const cellH = 34;
  const gap = 4;
  const rowGap = 10;
  const step = cellW + gap;
  const hasLabels = spec.rows.some((r) => r.label !== undefined && r.label.length > 0);
  const maxLabelChars = spec.rows.reduce((acc, r) => Math.max(acc, (r.label ?? "").length), 0);
  const labelPad = hasLabels ? Math.max(44, maxLabelChars * 9 + 24) : 20;
  const padRight = 20;
  const padTop = spec.showIndices === true ? 34 : 16;
  const padBottom = 16;

  const width = labelPad + maxBits * cellW + (maxBits - 1) * gap + padRight;
  const height = padTop + spec.rows.length * cellH + (spec.rows.length - 1) * rowGap + padBottom;

  const shapes: SvgPrimitive[] = [];
  const textShapes: SvgText[] = [];

  if (spec.showIndices === true) {
    for (let col = 0; col < maxBits; col += 1) {
      const bitIndex = maxBits - 1 - col;
      textShapes.push({
        kind: "text",
        x: labelPad + col * step + cellW / 2,
        y: 17,
        text: String(bitIndex),
        fill: "var(--muted)",
        fontSize: 11,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
    }
  }

  spec.rows.forEach((row, rIdx) => {
    const ry = padTop + rIdx * (cellH + rowGap);
    if (row.label !== undefined) {
      pushText(textShapes, {
        kind: "text",
        x: labelPad - 10,
        y: ry + cellH / 2,
        text: row.label,
        fill: "var(--muted)",
        fontSize: 13,
        textAnchor: "end",
        dominantBaseline: "central",
        mono: true,
      });
    }

    const highlighted = new Set(row.highlight ?? []);
    const startCol = maxBits - row.bits.length;
    const strokeColor = toneToken(row.tone, "var(--accent)");

    for (let i = 0; i < row.bits.length; i += 1) {
      const col = startCol + i;
      const bitIndex = row.bits.length - 1 - i;
      const isHighlighted = highlighted.has(bitIndex);
      const bx = labelPad + col * step;
      const ch = row.bits[i]!;

      shapes.push({
        kind: "rect",
        x: bx,
        y: ry,
        width: cellW,
        height: cellH,
        rx: 4,
        fill: isHighlighted ? "var(--selection)" : "var(--surface)",
        stroke: isHighlighted ? strokeColor : "var(--muted)",
        strokeWidth: isHighlighted ? 2 : 1,
      });

      textShapes.push({
        kind: "text",
        x: bx + cellW / 2,
        y: ry + cellH / 2,
        text: ch,
        fill: isHighlighted ? "var(--selection-text)" : ch === "1" ? "var(--text)" : "var(--muted)",
        fontSize: 14,
        textAnchor: "middle",
        dominantBaseline: "central",
        mono: true,
      });
    }
  });

  shapes.push(...textShapes);
  return buildLayout(width, height, ariaLabel, shapes);
}

function layoutGraph(spec: GraphDiagramSpec): DiagramLayout {
  if (spec.nodes.length === 0) return emptyLayout("Grafo vazio", "(grafo vazio)");

  const r = 18;
  const step = 72;
  const padX = 40;
  const padTop = 32;
  const padBottom = spec.nodes.some((n) => n.note !== undefined) ? 46 : 32;

  const xs = spec.nodes.map((n) => n.x);
  const ys = spec.nodes.map((n) => n.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const spanX = (Math.max(...xs) - minX) * step;
  const width = Math.max(200, padX * 2 + spanX);
  const height = padTop + (Math.max(...ys) - minY) * step + padBottom;
  const left = (width - spanX) / 2;
  const positions = new Map(
    spec.nodes.map((n) => [
      n.id,
      { cx: left + (n.x - minX) * step, cy: padTop + (n.y - minY) * step },
    ]),
  );

  const drawn = spec.edges.filter(
    (e) => e.from !== e.to && positions.has(e.from) && positions.has(e.to),
  );
  const shapes: SvgPrimitive[] = [];
  const labels: SvgText[] = [];

  for (const edge of drawn) {
    const from = positions.get(edge.from)!;
    const to = positions.get(edge.to)!;
    const length = Math.hypot(to.cx - from.cx, to.cy - from.cy) || 1;
    // Unit normal on the left of the edge, so opposite edges shift to opposite sides.
    const nx = (to.cy - from.cy) / length;
    const ny = (from.cx - to.cx) / length;
    const shift = drawn.some((o) => o.from === edge.to && o.to === edge.from) ? 7 : 0;
    const directed = edge.directed === true;
    const seg = shortenSegment(
      from.cx + nx * shift,
      from.cy + ny * shift,
      to.cx + nx * shift,
      to.cy + ny * shift,
      r,
      directed ? r + 2 : r,
    );
    const color = toneToken(edge.tone, "var(--muted)");
    shapes.push({
      kind: "line",
      ...seg,
      stroke: color,
      strokeWidth: 1.5,
      ...(directed ? { arrowEnd: true } : {}),
    });
    if (edge.label !== undefined) {
      labels.push({
        kind: "text",
        x: clamp((seg.x1 + seg.x2) / 2 + nx * 11, 14, width - 14),
        y: clamp((seg.y1 + seg.y2) / 2 + ny * 11, 10, height - 10),
        text: edge.label,
        fill: toneToken(edge.tone, "var(--text)"),
        fontSize: 11,
        textAnchor: "middle",
        dominantBaseline: "central",
      });
    }
  }

  for (const node of spec.nodes) {
    const { cx, cy } = positions.get(node.id)!;
    const color = toneToken(node.tone);
    shapes.push({
      kind: "circle",
      cx,
      cy,
      r,
      fill: "var(--surface)",
      stroke: color,
      strokeWidth: 1.5,
    });
    pushText(shapes, {
      kind: "text",
      x: cx,
      y: cy,
      text: node.label,
      fill: "var(--text)",
      fontSize: 13,
      textAnchor: "middle",
      dominantBaseline: "central",
    });
    if (node.note !== undefined) {
      pushText(shapes, {
        kind: "text",
        x: cx,
        y: cy + r + 13,
        text: node.note,
        fill: "var(--muted)",
        fontSize: 11,
        textAnchor: "middle",
      });
    }
  }
  // Labels go last so that no line or node covers a weight.
  for (const label of labels) pushText(shapes, label);

  const ariaLabel = `Grafo com ${String(spec.nodes.length)} nós e ${String(drawn.length)} arestas`;
  return buildLayout(width, height, ariaLabel, shapes);
}

/** Computes bounded, deterministic SVG primitives for any DiagramSpec. */
export function layoutDiagram(spec: DiagramSpec): DiagramLayout {
  switch (spec.type) {
    case "memory":
      return layoutMemory(spec);
    case "range":
      return layoutRange(spec);
    case "sequence":
      return layoutSequence(spec);
    case "tree":
      return layoutTree(spec);
    case "graph":
      return layoutGraph(spec);
    case "bitmask":
      return layoutBitmask(spec);
  }
}
