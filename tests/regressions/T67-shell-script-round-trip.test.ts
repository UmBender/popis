// Bug: the script round-trip property builds functions named after reserved words (`do`, `if`),
// which bash rejects as syntax errors; the parser should reject them naming the reserved word.
import { describe, expect, it } from "vitest";
import { formatShell, parseShell, type ShellNode } from "../../src/shell/parse";

const text = (value: string) => ({ parts: [{ type: "text" as const, value }] });

const colonTest: ShellNode = { kind: "test", expr: { type: "unary", op: "-f", arg: text(":") } };
const zero: ShellNode = { kind: "arith", expr: { type: "num", value: 0 } };

const firstText = 'for (( ; ;  )); do "$((0))"; done; do() { [[ -f : ]]; } && a() { (( 0 )); }';
const firstTree: ShellNode = {
  kind: "list",
  first: {
    kind: "forarith",
    init: null,
    condition: null,
    step: null,
    body: {
      kind: "command",
      words: [
        { parts: [{ type: "dq", parts: [{ type: "arith", expr: { type: "num", value: 0 } }] }] },
      ],
      redirs: [],
    },
  },
  rest: [
    { op: ";", node: { kind: "funcdef", name: "do", body: colonTest } },
    { op: "&&", node: { kind: "funcdef", name: "a", body: zero } },
  ],
};

const reducedFirstText = "do() { [[ -f : ]]; }";
const reducedFirstTree: ShellNode = { kind: "funcdef", name: "do", body: colonTest };

const secondText = "if() { $a; }";
const secondTree: ShellNode = {
  kind: "funcdef",
  name: "if",
  body: { kind: "command", words: [{ parts: [{ type: "var", name: "a" }] }], redirs: [] },
};

function rejection(source: string): string | null {
  const result = parseShell(source);
  return result.ok ? null : result.error;
}

const reservedName = (name: string) => new RegExp(`\\b${name}\\b.*reservada`);

describe("regression T67 shell-script-round-trip", () => {
  it("the first fuzz counterexample is rejected, whole and reduced", () => {
    expect(formatShell(firstTree)).toBe(firstText);
    expect(formatShell(reducedFirstTree)).toBe(reducedFirstText);

    expect(rejection(firstText)).not.toBeNull();
    expect(rejection(reducedFirstText)).toMatch(reservedName("do"));
  });

  it("the second fuzz counterexample is rejected as a reserved name", () => {
    expect(formatShell(secondTree)).toBe(secondText);

    expect(rejection(secondText)).toMatch(reservedName("if"));
  });

  it("parser rejects a function named with a reserved word", () => {
    for (const name of ["if", "do", "for", "in", "select"]) {
      expect(rejection(`${name}() { a; }`), name).toMatch(reservedName(name));
    }
    expect(rejection("[[() { a; }")).not.toBeNull();
  });
});
