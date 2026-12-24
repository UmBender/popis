import type { Generator, Problem } from "../core/problem";
import type { KindSettings } from "./kinds";

export type AbsoluteKind = "distance" | "solve" | "count" | "min-sum" | "manhattan";

export const ABSOLUTE_KINDS: readonly AbsoluteKind[] = [
  "distance",
  "solve",
  "count",
  "min-sum",
  "manhattan",
];

export type AbsoluteSettings = KindSettings<AbsoluteKind>;

export const DEFAULT_ABSOLUTE: AbsoluteSettings = { kinds: ABSOLUTE_KINDS };

export function skillOfKind(kind: AbsoluteKind): string {
  return `absolute.${kind}`;
}

export const absolute: Generator<AbsoluteSettings> = {
  id: "absolute",

  generate(): Problem {
    throw new Error("todo");
  },

  check(): boolean {
    throw new Error("todo");
  },
};
