// Bug: the T53 session engine printed "No breakpoints or watchpoints." for an
// empty list and showed conditions in the parser's normalized form ("1 < i").
// gdb 18.1 prints "No breakpoints, watchpoints, tracepoints, or catchpoints."
// and the condition as typed.
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const SUM = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int solve(int n) {",
  "  int ans = 0;",
  "  for (int i = 1; i <= n; i++) {",
  "    ans += i;",
  "  }",
  "  return ans;",
  "}",
  "int main() {",
  "  int n;",
  "  cin >> n;",
  '  cout << solve(n) << "\\n";',
  "  return 0;",
  "}",
].join("\n");

describe("regression T53 session-info-breakpoints-text", () => {
  it("info breakpoints with nothing set prints gdb 18.1's empty-list line", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("info breakpoints")).toBe(
      "No breakpoints, watchpoints, tracepoints, or catchpoints.",
    );
  });

  it("info breakpoints shows a condition set by condition as typed", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("condition 1 i > 1");
    expect(s.exec("info breakpoints")).toBe(
      [
        "Num     Type           Disp Enb Address            What",
        "1       breakpoint     keep y   ADDR in solve(int) at sol.cpp:7",
        "\tstop only if i > 1",
      ].join("\n"),
    );
  });

  it("info breakpoints shows a condition set by break if as typed", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7 if i > 1");
    expect(s.exec("info breakpoints")).toContain("\tstop only if i > 1");
  });
});
