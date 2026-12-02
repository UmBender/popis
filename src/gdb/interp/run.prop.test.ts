import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_SCRIPTS,
  INTERP_PROGRAMS,
  type InterpProgram,
  type RecordedEvent,
} from "./programs/catalog";
import { runToEnd, traceScript } from "./trace";

// T27 AC-1 (integer semantics of ADR-T27-1 section 2) and AC-2 (the `for`
// line rule of section 3, generalised from the recorded `for-sum` runs).

const RUNS = Number(process.env["FC_NUM_RUNS"] ?? 300);

function adHoc(lines: readonly string[], input: string): InterpProgram {
  return {
    id: "prop",
    title: "",
    lines: ["#include <iostream>", "using namespace std;", "", ...lines],
    input,
    scripts: [],
  };
}

const INT_MIN = -2147483648;

describe("interpreter integer semantics (AC-1)", () => {
  it("division and remainder truncate toward zero and trap like x86", () => {
    const lines = [
      "int main() {",
      "  int a;",
      "  int b;",
      "  cin >> a >> b;",
      '  cout << a / b << " " << a % b << "\\n";',
      "  return 0;",
      "}",
    ];
    const int32 = fc.integer({ min: INT_MIN, max: 2147483647 });
    const divisor = fc.oneof(int32, fc.constantFrom(0, -1, 1));
    fc.assert(
      fc.property(int32, divisor, (a, b) => {
        const res = runToEnd(adHoc(lines, `${String(a)} ${String(b)}\n`));
        if (b === 0 || (a === INT_MIN && b === -1)) {
          expect(res).toEqual({ output: "", end: { kind: "signaled", signal: "SIGFPE" } });
          return;
        }
        const q = BigInt(a) / BigInt(b);
        const r = BigInt(a) % BigInt(b);
        expect(res).toEqual({
          output: `${q.toString()} ${r.toString()}\n`,
          end: { kind: "exited", code: 0 },
        });
      }),
      { numRuns: RUNS },
    );
  });

  it("unsigned int arithmetic wraps modulo 2^32", () => {
    const lines = [
      "int main() {",
      "  unsigned int u;",
      "  unsigned int v;",
      "  cin >> u >> v;",
      '  cout << u - v << " " << u * v << " " << u + v << "\\n";',
      "  return 0;",
      "}",
    ];
    const uint32 = fc.integer({ min: 0, max: 4294967295 });
    fc.assert(
      fc.property(uint32, uint32, (u, v) => {
        const wrap = (x: bigint): string => BigInt.asUintN(32, x).toString();
        const U = BigInt(u);
        const V = BigInt(v);
        expect(runToEnd(adHoc(lines, `${String(u)} ${String(v)}\n`)).output).toBe(
          `${wrap(U - V)} ${wrap(U * V)} ${wrap(U + V)}\n`,
        );
      }),
      { numRuns: RUNS },
    );
  });

  it("signed overflow wraps in two's complement and assignment truncates", () => {
    const lines = [
      "int main() {",
      "  long long x;",
      "  cin >> x;",
      "  long long y = x * x;",
      "  int t = y;",
      "  short s = t;",
      '  cout << y << " " << t << " " << s << "\\n";',
      "  return 0;",
      "}",
    ];
    const big = fc.bigInt({ min: -(2n ** 62n), max: 2n ** 62n });
    fc.assert(
      fc.property(big, (x) => {
        const y = BigInt.asIntN(64, x * x);
        const t = BigInt.asIntN(32, y);
        const s = BigInt.asIntN(16, t);
        expect(runToEnd(adHoc(lines, `${x.toString()}\n`)).output).toBe(
          `${y.toString()} ${t.toString()} ${s.toString()}\n`,
        );
      }),
      { numRuns: RUNS },
    );
  });
});

describe("interpreter line rules (AC-2)", () => {
  it("next stops at the for header once per iteration and once more on the failing check", () => {
    const forSum = INTERP_PROGRAMS.find((p) => p.id === "for-sum")!;
    const nextScript = DEFAULT_SCRIPTS.find((s) => s.id === "next")!;
    const stop = (line: number): RecordedEvent => ({
      kind: "stop",
      func: "main",
      args: "",
      line,
      depth: 1,
    });
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 30 }), (n) => {
        const program = { ...forSum, input: `${String(n)}\n` };
        const loop = Array.from({ length: n }, () => [stop(9), stop(8)]).flat();
        expect(traceScript(program, nextScript)).toEqual([
          stop(6),
          stop(7),
          stop(8),
          ...loop,
          stop(11),
          stop(12),
          stop(13),
          { kind: "stop", func: "__libc_start_call_main", args: "", line: 0, depth: 3 },
          { kind: "exited", code: 0 },
        ]);
        expect(runToEnd(program).output).toBe(`${String((n * (n + 1)) / 2)}\n`);
      }),
      { numRuns: RUNS },
    );
  });
});
