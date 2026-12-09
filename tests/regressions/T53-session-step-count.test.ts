// Bug: "next 2" and "step 2" in the T53 session engine printed every
// intermediate line (and its displays) and kept stepping after a breakpoint.
// gdb 18.1 prints only the final stop, keeps the program's output, and a
// breakpoint hit on the way ends the count.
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

describe("regression T53 session-step-count", () => {
  it("next with a count prints only the final line and its displays", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("tbreak 5");
    s.exec("run");
    expect(s.exec("next 2")).toBe("7\t    ans += i;");
    s.exec("display ans");
    expect(s.exec("next 2")).toBe("7\t    ans += i;\n1: ans = 1");
  });

  it("next with a count keeps the program's output", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 13");
    s.exec("run");
    expect(s.exec("next 3")).toBe("6\n16\t}");
  });

  it("a breakpoint hit ends the count", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("step 2")).toBe("\nBreakpoint 1, solve (n=3) at sol.cpp:7\n7\t    ans += i;");
    expect(s.exec("next 3")).toBe("\nBreakpoint 1, solve (n=3) at sol.cpp:7\n7\t    ans += i;");
  });
});
