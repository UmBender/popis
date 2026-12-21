import { describe, expect, it } from "vitest";
import { libraryEntries } from "../../lib/entries";
import { typeableLength } from "../engine";
import { NOTEBOOK_DATA } from "./index";
import { normalizeCode, notebookParts, splitParts } from "./normalize";

// T48 AC-2: the notebook's code becomes text the T10 engine can type.

/** A top-level block of `n` lines: a function with `n - 2` statements. */
function block(name: string, n: number): string {
  const body = Array.from({ length: n - 2 }, (_, i) => `\tx += ${String(i)};`);
  return [`void ${name}() {`, ...body, "}"].join("\n");
}

describe("normalizeCode", () => {
  it("normalizeCode turns leading tabs into four spaces", () => {
    expect(normalizeCode("int main() {\n\tif (x) {\n\t\ty();\n\t}\n}")).toBe(
      "int main() {\n    if (x) {\n        y();\n    }\n}",
    );
  });

  it("normalizeCode turns a tab inside a line into one space", () => {
    expect(normalizeCode("int\tx;")).toBe("int x;");
  });

  it("normalizeCode strips trailing spaces and tabs", () => {
    expect(normalizeCode("int x; \t\nint y;   ")).toBe("int x;\nint y;");
  });

  it("normalizeCode drops blank lines and whitespace-only lines", () => {
    expect(normalizeCode("a;\n\n\t\nb;\n\nc;")).toBe("a;\nb;\nc;");
  });

  it("normalizeCode converts CRLF to LF and drops the final newline", () => {
    expect(normalizeCode("a;\r\nb;\r\n")).toBe("a;\nb;");
  });

  it("normalizeCode keeps spaces that already indent a line", () => {
    expect(normalizeCode("f(a,\n  b);")).toBe("f(a,\n  b);");
  });
});

describe("splitParts", () => {
  it("splitParts keeps a short template in one part", () => {
    const code = normalizeCode(block("f", 10));
    expect(splitParts(code)).toEqual([code]);
  });

  it("splitParts of an empty text is no part", () => {
    expect(splitParts("")).toEqual([]);
  });

  it("splitParts splits at top-level blocks and packs neighbours up to the limit", () => {
    const a = normalizeCode(block("a", 30));
    const b = normalizeCode(block("b", 30));
    const c = normalizeCode(block("c", 30));
    expect(splitParts(`${a}\n${b}\n${c}`)).toEqual([`${a}\n${b}`, c]);
  });

  it("splitParts starts a new block after a line that ends with a semicolon", () => {
    const head = Array.from({ length: 40 }, (_, i) => `using t${String(i)} = int;`).join("\n");
    const tail = normalizeCode(block("f", 30));
    expect(splitParts(`${head}\n${tail}`)).toEqual([head, tail]);
  });

  it("splitParts does not split between a template header and its struct", () => {
    const a = normalizeCode(block("a", 58));
    const struct = ["template<class T>", "struct S {", "    T v;", "};"].join("\n");
    const parts = splitParts(`${a}\n${struct}`);
    expect(parts).toEqual([a, struct]);
  });

  it("splitParts keeps one oversized block whole", () => {
    const big = normalizeCode(block("big", 80));
    const small = normalizeCode(block("small", 5));
    expect(splitParts(`${small}\n${big}`)).toEqual([small, big]);
  });

  it("splitParts accepts another line limit", () => {
    const a = normalizeCode(block("a", 5));
    const b = normalizeCode(block("b", 5));
    expect(splitParts(`${a}\n${b}`, 8)).toEqual([a, b]);
  });
});

describe("notebookParts", () => {
  it("notebookParts of a long template joins back to the normalized code", () => {
    const raw = `${block("a", 40)}\n\n${block("b", 40)}\n`;
    expect(notebookParts(raw).join("\n")).toBe(normalizeCode(raw));
    expect(notebookParts(raw)).toHaveLength(2);
  });

  it("notebookParts of every committed template fits the engine rules", () => {
    for (const t of NOTEBOOK_DATA.templates) {
      const parts = notebookParts(t.code);
      expect(parts.length).toBeGreaterThan(0);
      for (const part of parts) {
        expect(part).not.toMatch(/\t/);
        expect(part).not.toMatch(/\n\s*\n/);
        expect(part).not.toMatch(/[ \t]$/m);
        expect(typeableLength(part)).toBeGreaterThan(0);
      }
      expect(parts.join("\n")).toBe(normalizeCode(t.code));
    }
  });

  it("notebookParts of every own library entry fits the engine rules", () => {
    expect(libraryEntries.length).toBeGreaterThan(0);
    for (const entry of libraryEntries) {
      const parts = notebookParts(entry.code);
      expect(parts.length, entry.id).toBeGreaterThan(0);
      for (const part of parts) {
        expect(part).not.toMatch(/\t/);
        expect(part).not.toMatch(/\n\s*\n/);
        expect(part).not.toMatch(/[ \t]$/m);
        expect(typeableLength(part)).toBeGreaterThan(0);
      }
      expect(parts.join("\n")).toBe(normalizeCode(entry.code));
    }
  });
});
