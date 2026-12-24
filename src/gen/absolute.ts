import type { Generator, Problem } from "../core/problem";
import { createRng, retry, type Rng } from "../core/rng";
import { validateKinds, type KindSettings } from "./kinds";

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

type Built = { readonly prompt: string; readonly answer: number };

/** A number as shown in prompts, with a real minus sign. */
function show(n: number): string {
  return n < 0 ? `−${String(-n)}` : String(n);
}

function nonZero(rng: Rng, limit: number): number {
  return retry(
    () => rng.int(-limit, limit),
    (n) => n !== 0,
  );
}

function distance(rng: Rng): Built {
  const [a, b] = retry(
    () => [nonZero(rng, 60), nonZero(rng, 60)] as const,
    ([from, to]) => Math.abs(from - to) >= 5,
  );
  const second = b < 0 ? `(${show(b)})` : show(b);
  return { prompt: `|${show(a)} − ${second}|`, answer: Math.abs(a - b) };
}

/** The larger or smaller root of |x − a| = b, with both roots positive. */
function solve(rng: Rng): Built {
  const a = rng.int(2, 60);
  const b = rng.int(1, a - 1);
  const larger = rng.pick([true, false]);
  return {
    prompt: `|x − ${String(a)}| = ${String(b)}: ${larger ? "maior" : "menor"} x`,
    answer: larger ? a + b : a - b,
  };
}

/** How many integers are within b of a. */
function count(rng: Rng): Built {
  const a = nonZero(rng, 30);
  const b = rng.int(2, 40);
  const closed = rng.pick([true, false]);
  const inside = `|x ${a < 0 ? "+" : "−"} ${String(Math.abs(a))}|`;
  return {
    prompt: `inteiros x com ${inside} ${closed ? "≤" : "<"} ${String(b)}`,
    answer: closed ? 2 * b + 1 : 2 * b - 1,
  };
}

/** The sum of distances is smallest at the median of the points. */
function minSum(rng: Rng): Built {
  const size = rng.pick([3, 4]);
  const points: number[] = [];
  while (points.length < size) {
    const point = rng.int(1, 30);
    if (!points.includes(point)) points.push(point);
  }
  const median = [...points].sort((a, b) => a - b)[Math.floor(size / 2)] as number;
  return {
    prompt: `mínimo de ${points.map((p) => `|x − ${String(p)}|`).join(" + ")}`,
    answer: points.reduce((total, p) => total + Math.abs(median - p), 0),
  };
}

function manhattan(rng: Rng): Built {
  const coordinate = () => rng.int(-20, 20);
  const [x1, y1, x2, y2] = retry(
    () => [coordinate(), coordinate(), coordinate(), coordinate()] as const,
    ([ax, ay, bx, by]) => ax !== bx && ay !== by,
  );
  return {
    prompt: `Manhattan de (${show(x1)}, ${show(y1)}) a (${show(x2)}, ${show(y2)})`,
    answer: Math.abs(x2 - x1) + Math.abs(y2 - y1),
  };
}

const BUILDERS: Readonly<Record<AbsoluteKind, (rng: Rng) => Built>> = {
  distance,
  solve,
  count,
  "min-sum": minSum,
  manhattan,
};

export const absolute: Generator<AbsoluteSettings> = {
  id: "absolute",

  generate(seed: number, params: AbsoluteSettings): Problem {
    if (validateKinds(params).length > 0) throw new RangeError("absolute settings need a kind");
    const rng = createRng(seed);
    const kind = rng.pick(params.kinds);
    const { prompt, answer } = BUILDERS[kind](rng);
    return { skill: skillOfKind(kind), prompt, answer: String(answer), seed, params };
  },

  check(problem: Problem, input: string): boolean {
    return input.trim() === problem.answer;
  },
};
