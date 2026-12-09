// Bug: the T53 session engine accepted a condition naming a variable that is
// not in scope at the breakpoint's line ("break 9 if i > 1", i lives in the
// for), and stopped silently when a condition failed to evaluate. gdb 18.1
// rejects the first with 'No symbol "i" in current context.' and, for the
// second, prints "Error in testing condition for breakpoint N:" and the error
// before the stop.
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

describe("regression T53 session-condition-scope-errors", () => {
  it("a condition naming a variable out of scope at the breakpoint line is rejected", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break 9 if i > 1")).toBe('No symbol "i" in current context.');
  });

  it("a condition that fails to evaluate reports the error and stops", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7 if ans / 0 > 1");
    expect(s.exec("run")).toBe(
      [
        "Starting program: ./sol",
        "Error in testing condition for breakpoint 1:",
        "Division by zero",
        "",
        "Breakpoint 1, solve (n=3) at sol.cpp:7",
        "7\t    ans += i;",
      ].join("\n"),
    );
  });
});
