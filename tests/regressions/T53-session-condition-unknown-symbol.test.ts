// Bug: the T53 session engine accepted conditions naming unknown variables
// ("condition 1 nosuch > 1", "break 8 if nosuch") and then stopped on every
// hit. gdb 18.1 rejects them when they are set: it prints
// 'No symbol "nosuch" in current context.' and keeps the old state.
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

describe("regression T53 session-condition-unknown-symbol", () => {
  it("condition naming an unknown variable is rejected and the breakpoint stays unconditional", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    expect(s.exec("condition 1 nosuch > 1")).toBe('No symbol "nosuch" in current context.');
    expect(s.exec("info breakpoints")).not.toContain("stop only if");
  });

  it("break if naming an unknown variable is rejected and sets no breakpoint", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break 8 if nosuch")).toBe('No symbol "nosuch" in current context.');
    expect(s.exec("info breakpoints")).toBe(
      "No breakpoints, watchpoints, tracepoints, or catchpoints.",
    );
  });

  it("a condition over a parameter and a local of the breakpoint's function is accepted", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break 7 if ans > n")).toBe("Breakpoint 1 at ADDR: file sol.cpp, line 7.");
  });
});
