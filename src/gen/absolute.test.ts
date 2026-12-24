import { describe, expect, it } from "vitest";
import {
  ABSOLUTE_KINDS,
  absolute,
  DEFAULT_ABSOLUTE,
  skillOfKind,
  type AbsoluteKind,
} from "./absolute";

const only = (kind: AbsoluteKind) => ({ kinds: [kind] });
const INT = "(−?\\d+)";

function num(text: string | undefined): number {
  return Number((text ?? "").replace("−", "-"));
}

/** Problems of one kind for the seeds 0..199. */
function samples(kind: AbsoluteKind) {
  return Array.from({ length: 200 }, (_, seed) => absolute.generate(seed, only(kind)));
}

/** The mistake each kind invites, read from the prompt; null when it has none. */
const TYPICAL_ERROR: Record<AbsoluteKind, (prompt: string) => number | null> = {
  // Adding the absolute values where they should be subtracted, and vice versa.
  distance: (prompt) => {
    const m = new RegExp(`^\\|${INT} − \\(?${INT}\\)?\\|$`).exec(prompt);
    const [a, b] = [num(m?.[1]), num(m?.[2])];
    return Math.sign(a) === Math.sign(b)
      ? Math.abs(a) + Math.abs(b)
      : Math.abs(Math.abs(a) - Math.abs(b));
  },
  // The other root.
  solve: (prompt) => {
    const m = /^\|x − (\d+)\| = (\d+): (maior|menor) x$/.exec(prompt);
    const [a, b] = [num(m?.[1]), num(m?.[2])];
    return m?.[3] === "maior" ? a - b : a + b;
  },
  count: (prompt) => 2 * num(/[≤<] (\d+)$/.exec(prompt)?.[1]),
  // The sum at the rounded mean.
  "min-sum": (prompt) => {
    const points = [...prompt.matchAll(/x − (\d+)/g)].map((m) => num(m[1]));
    const sumAt = (x: number) => points.reduce((s, p) => s + Math.abs(x - p), 0);
    const atMean = sumAt(Math.round(points.reduce((s, p) => s + p, 0) / points.length));
    const best = Math.min(...points.map(sumAt));
    return atMean === best ? null : atMean;
  },
  // The larger of the two differences.
  manhattan: (prompt) => {
    const m = new RegExp(`^Manhattan de \\(${INT}, ${INT}\\) a \\(${INT}, ${INT}\\)$`).exec(prompt);
    const [x1, y1, x2, y2] = [1, 2, 3, 4].map((i) => num(m?.[i]));
    return Math.max(Math.abs((x2 ?? 0) - (x1 ?? 0)), Math.abs((y2 ?? 0) - (y1 ?? 0)));
  },
};

describe("absolute value prompts", () => {
  it("absolute lists the five kinds, all on by default", () => {
    expect(ABSOLUTE_KINDS).toEqual(["distance", "solve", "count", "min-sum", "manhattan"]);
    expect(DEFAULT_ABSOLUTE).toEqual({ kinds: ABSOLUTE_KINDS });
    expect(absolute.id).toBe("absolute");
    for (const kind of ABSOLUTE_KINDS) expect(skillOfKind(kind)).toBe(`absolute.${kind}`);
  });

  it.each<[AbsoluteKind, RegExp]>([
    ["distance", /^\|−?\d+ − (\d+|\(−\d+\))\|$/],
    ["solve", /^\|x − \d+\| = \d+: (maior|menor) x$/],
    ["count", /^inteiros x com \|x [−+] \d+\| [≤<] \d+$/],
    ["min-sum", /^mínimo de \|x − \d+\|( \+ \|x − \d+\|){2,3}$/],
    ["manhattan", /^Manhattan de \(−?\d+, −?\d+\) a \(−?\d+, −?\d+\)$/],
  ])("%s prompts follow the format and answer a non-negative integer", (kind, format) => {
    for (const p of samples(kind)) {
      expect(p.prompt).toMatch(format);
      expect(p.answer).toMatch(/^\d+$/);
      expect(p.skill).toBe(skillOfKind(kind));
    }
  });

  it("every variant of each prompt shows up", () => {
    const has = (kind: AbsoluteKind, pattern: RegExp) =>
      samples(kind).some((p) => pattern.test(p.prompt));
    expect(has("distance", /− \(−/)).toBe(true);
    expect(has("distance", /^\|−/)).toBe(true);
    expect(has("solve", /maior x$/)).toBe(true);
    expect(has("solve", /menor x$/)).toBe(true);
    expect(has("count", /≤/)).toBe(true);
    expect(has("count", /</)).toBe(true);
    expect(has("count", /x \+ /)).toBe(true);
    expect(has("count", /x − /)).toBe(true);
    expect(has("min-sum", /^[^+]+(\+[^+]+){2}$/)).toBe(true);
    expect(has("min-sum", /^[^+]+(\+[^+]+){3}$/)).toBe(true);
  });

  it("a single kind is required", () => {
    expect(() => absolute.generate(1, { kinds: [] })).toThrow(RangeError);
  });
});

describe("absolute value checker", () => {
  it.each(ABSOLUTE_KINDS)("%s checker accepts only the canonical integer", (kind) => {
    for (const p of samples(kind)) {
      const x = Number(p.answer);
      expect(absolute.check(p, p.answer)).toBe(true);
      expect(absolute.check(p, `  ${p.answer} `)).toBe(true);
      for (const wrong of ["", " ", "x", `+${p.answer}`, `${p.answer}.0`, `0${p.answer}`]) {
        expect(absolute.check(p, wrong)).toBe(false);
      }
      for (const wrong of [`-${p.answer}`, `−${p.answer}`, String(x - 1), String(x + 1)]) {
        expect(absolute.check(p, wrong)).toBe(false);
      }
    }
  });

  it.each(ABSOLUTE_KINDS)("%s checker rejects the typical mistake", (kind) => {
    let tried = 0;
    for (const p of samples(kind)) {
      const wrong = TYPICAL_ERROR[kind](p.prompt);
      if (wrong === null) continue;
      tried += 1;
      expect(absolute.check(p, String(wrong))).toBe(false);
    }
    expect(tried).toBeGreaterThan(0);
  });
});
