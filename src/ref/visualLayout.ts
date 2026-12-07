import type { DiagramSpec } from "./visual";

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

/** Computes bounded, deterministic SVG primitives for any DiagramSpec. */
export function layoutDiagram(_spec: DiagramSpec): DiagramLayout {
  void _spec;
  throw new Error("todo");
}
