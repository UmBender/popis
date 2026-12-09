import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { MAX_PART_LINES, normalizeCode, splitParts } from "./normalize";

// T48 AC-2: normalization is idempotent and splitting loses nothing.

const lineText = fc.stringMatching(/^[a-z(){};=+ ]{0,12}$/);
const indent = fc.constantFrom("", "\t", "\t\t", "  ", " \t");
const line = fc
  .tuple(indent, lineText, fc.constantFrom("", " ", "\t"))
  .map(([a, b, c]) => a + b + c);
const rawCode = fc
  .tuple(fc.array(line, { maxLength: 150 }), fc.constantFrom("\n", "\r\n"))
  .map(([lines, eol]) => lines.join(eol));

/** Raw code that has top-level blocks, so the splitter has something to cut. */
const blocky = fc
  .array(fc.integer({ min: 2, max: 90 }), { minLength: 1, maxLength: 6 })
  .map((sizes) =>
    sizes
      .map((n, k) => {
        const body = Array.from({ length: n - 2 }, (_, i) => `\tx += ${String(i)};`);
        return [`void f${String(k)}() {`, ...body, "}"].join("\n");
      })
      .join("\n"),
  );

describe("normalizeCode properties", () => {
  it("normalizeCode is idempotent", () => {
    fc.assert(
      fc.property(rawCode, (code) => {
        const once = normalizeCode(code);
        expect(normalizeCode(once)).toBe(once);
      }),
    );
  });

  it("normalizeCode leaves no tab, blank line, trailing space or CR", () => {
    fc.assert(
      fc.property(rawCode, (code) => {
        const out = normalizeCode(code);
        expect(out).not.toMatch(/[\t\r]/);
        expect(out.split("\n").every((l) => out === "" || l.trim() !== "")).toBe(true);
        expect(out).not.toMatch(/ $/m);
      }),
    );
  });
});

describe("splitParts properties", () => {
  it("joining the parts rebuilds the normalized code", () => {
    fc.assert(
      fc.property(blocky, (code) => {
        const normalized = normalizeCode(code);
        expect(splitParts(normalized).join("\n")).toBe(normalized);
      }),
    );
  });

  it("no part passes the limit unless it is a single block", () => {
    fc.assert(
      fc.property(blocky, (code) => {
        for (const part of splitParts(normalizeCode(code))) {
          const lines = part.split("\n");
          if (lines.length <= MAX_PART_LINES) continue;
          const topLevelStarts = lines.filter((l, i) => i > 0 && /^[a-z]/.test(l)).length;
          expect(topLevelStarts).toBe(0);
        }
      }),
    );
  });

  it("splitParts never returns an empty part", () => {
    fc.assert(
      fc.property(rawCode, (code) => {
        for (const part of splitParts(normalizeCode(code))) expect(part).not.toBe("");
      }),
    );
  });
});
