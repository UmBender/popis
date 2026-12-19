import type { HighlightLang } from "../highlight/tokenize";

/** Semantic tone mapped to Kanagawa Dragon theme tokens in the UI and SVG layout. */
export type VisualTone = "accent" | "correct" | "wrong" | "warning" | "muted";

/** A single paired code or output line with an explanatory note. */
export type AnnotatedRow = {
  readonly code: string;
  readonly note: string;
  readonly kind?: "code" | "output";
};

/** Line-by-line annotated code and output explanation block. */
export type AnnotatedVisualBlock = {
  readonly kind: "annotated";
  readonly title: string;
  readonly caption?: string;
  readonly lang?: HighlightLang | null;
  readonly rows: readonly AnnotatedRow[];
};

/** One cell in a step-by-step state table. */
export type StepCell =
  | string
  | {
      readonly text: string;
      readonly code?: boolean;
      readonly tone?: VisualTone;
    };

/** One row in a step-by-step state table. */
export type StepRow = {
  readonly cells: readonly StepCell[];
};

/** Declarative step-by-step state evolution table. */
export type StepsVisualBlock = {
  readonly kind: "steps";
  readonly title: string;
  readonly caption?: string;
  readonly columns: readonly string[];
  readonly rows: readonly StepRow[];
};

/** One cell of a contiguous memory or vector diagram. */
export type MemoryCell = {
  readonly value: string;
  readonly label?: string;
  readonly state?: "used" | "free" | "active" | "warning" | "wrong";
};

/** Range bracket spanning [from, to) or [from, to] over indexed elements. */
export type DiagramRange = {
  readonly from: number;
  readonly to: number;
  readonly label: string;
  readonly tone?: VisualTone;
  readonly position?: "top" | "bottom";
  readonly halfOpen?: boolean;
};

/** Point marker / iterator arrow attached to an index (including past-the-end). */
export type DiagramMarker = {
  readonly index: number;
  readonly label: string;
  readonly tone?: VisualTone;
  readonly position?: "top" | "bottom";
};

/** Operation callout attached to a stack, queue or deque diagram. */
export type SequenceOp =
  | string
  | {
      readonly label: string;
      readonly side?: "front" | "back" | "top" | "bottom";
      readonly tone?: VisualTone;
    };

/** Node in a declarative tree or heap diagram. */
export type TreeNode = {
  readonly id: string;
  readonly label: string;
  readonly parent?: string;
  readonly side?: "left" | "right";
  readonly note?: string;
  readonly tone?: VisualTone;
};

/** Explicit or auxiliary edge between nodes in a tree diagram. */
export type TreeEdge = {
  readonly from: string;
  readonly to: string;
  readonly label?: string;
  readonly dashed?: boolean;
  readonly tone?: VisualTone;
};

/** One row of bits in a MSB-to-LSB bitmask diagram. */
export type BitmaskRow = {
  readonly label?: string;
  readonly bits: string;
  readonly highlight?: readonly number[];
  readonly tone?: VisualTone;
};

/** Contiguous memory / capacity vs size diagram specification. */
export type MemoryDiagramSpec = {
  readonly type: "memory";
  readonly cells: readonly MemoryCell[];
  readonly ranges?: readonly DiagramRange[];
  readonly markers?: readonly DiagramMarker[];
};

/** Half-open [begin, end) iterator range diagram specification. */
export type RangeDiagramSpec = {
  readonly type: "range";
  readonly items: readonly string[];
  readonly ranges: readonly DiagramRange[];
  readonly markers?: readonly DiagramMarker[];
};

/** Stack, queue or deque sequence diagram specification. */
export type SequenceDiagramSpec = {
  readonly type: "sequence";
  readonly mode: "stack" | "queue" | "deque";
  readonly items: readonly string[];
  readonly ops?: readonly SequenceOp[];
};

/** Binary tree, heap or node-link diagram specification. */
export type TreeDiagramSpec = {
  readonly type: "tree";
  readonly nodes: readonly TreeNode[];
  readonly edges?: readonly TreeEdge[];
};

/** Aligned MSB-to-LSB bitmask diagram specification. */
export type BitmaskDiagramSpec = {
  readonly type: "bitmask";
  readonly rows: readonly BitmaskRow[];
  readonly showIndices?: boolean;
};

/** Node of a graph diagram, placed by hand: there is no automatic layout. */
export type GraphNode = {
  readonly id: string;
  readonly label: string;
  /** Column, in grid units. */
  readonly x: number;
  /** Row, in grid units. */
  readonly y: number;
  readonly note?: string;
  readonly tone?: VisualTone;
};

/** Edge between two graph nodes. Self-loops are not drawn. */
export type GraphEdge = {
  readonly from: string;
  readonly to: string;
  /** Draws an arrow at `to`; false by default. */
  readonly directed?: boolean;
  /** Weight or capacity. */
  readonly label?: string;
  readonly tone?: VisualTone;
};

/** Weighted, directed or undirected graph diagram specification. */
export type GraphDiagramSpec = {
  readonly type: "graph";
  readonly nodes: readonly GraphNode[];
  readonly edges: readonly GraphEdge[];
};

/** Discriminated union of supported declarative SVG diagram specifications. */
export type DiagramSpec =
  | MemoryDiagramSpec
  | RangeDiagramSpec
  | SequenceDiagramSpec
  | TreeDiagramSpec
  | BitmaskDiagramSpec
  | GraphDiagramSpec;

/** Declarative SVG diagram explanation block. */
export type DiagramVisualBlock = {
  readonly kind: "diagram";
  readonly title: string;
  readonly caption?: string;
  readonly diagram: DiagramSpec;
};

/** Discriminated union of all declarative visual explanation blocks. */
export type VisualBlock = AnnotatedVisualBlock | StepsVisualBlock | DiagramVisualBlock;
