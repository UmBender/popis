import { describe, expect, it } from "vitest";
import type { Frame } from "../../vim/lessons";
import { describeFrameChange } from "./exampleChange";

// T77 AC-2: the Ver step says what the last key changed in the example.

const base: Frame = {
  key: null,
  lines: ["alpha", "beta", "gamma"],
  cursor: { line: 0, col: 0 },
  mode: "normal",
};

const cases: readonly [string, Partial<Frame>, Partial<Frame>, string][] = [
  ["a changed line", {}, { lines: ["alpha", "BETA", "gamma"] }, "Mudou: o texto da linha 2."],
  ["an extra line", {}, { lines: ["alpha", "beta", "gamma", ""] }, "Mudou: o texto da linha 4."],
  ["a missing line", {}, { lines: ["alpha"] }, "Mudou: o texto da linha 2."],
  [
    "text and mode together",
    {},
    { lines: ["xalpha", "beta", "gamma"], mode: "insert" },
    "Mudou: o texto da linha 1.",
  ],
  ["normal to insert", {}, { mode: "insert" }, "Mudou: o modo, de normal para inserção."],
  ["insert to normal", { mode: "insert" }, {}, "Mudou: o modo, de inserção para normal."],
  ["normal to visual", {}, { mode: "visual" }, "Mudou: o modo, de normal para visual."],
  [
    "normal to cmdline",
    {},
    { mode: "cmdline", cursor: { line: 2, col: 1 } },
    "Mudou: o modo, de normal para linha de comando.",
  ],
  [
    "the cursor",
    { cursor: { line: 0, col: 3 } },
    { cursor: { line: 2, col: 1 } },
    "Mudou: o cursor, da linha 1, coluna 4 para a linha 3, coluna 2.",
  ],
  ["nothing", {}, { key: "x" }, "Nada mudou."],
];

describe("describeFrameChange (T77 AC-2)", () => {
  it.each(cases)("describeFrameChange with %s returns the exact text", (_, b, a, text) => {
    const before: Frame = { ...base, ...b };
    const after: Frame = { ...base, ...a };

    expect(describeFrameChange(before, after)).toBe(text);
  });
});
