// Bug: the T53 session engine ignored the count of "continue N". gdb 18.1 sets
// the ignore count of the breakpoint or watchpoint that stopped the program to
// N - 1 ("Will ignore next crossing of breakpoint 1.  Continuing.") or, after
// any other stop, prints "Not stopped at any breakpoint; argument ignored.".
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

describe("regression T53 session-continue-count", () => {
  it("continue N at a breakpoint skips its next N - 1 crossings", () => {
    const s = createGdbSession(SUM, "5\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("continue 1")).toMatch(
      /^Will stop next time breakpoint 1 is reached\. {2}Continuing\.\n\nBreakpoint 1, /,
    );
    expect(s.exec("print i")).toBe("$1 = 2");
    expect(s.exec("continue 2")).toMatch(
      /^Will ignore next crossing of breakpoint 1\. {2}Continuing\./,
    );
    expect(s.exec("print i")).toBe("$2 = 4");
    s.exec("up");
    expect(s.exec("continue 3")).toBe(
      [
        "Will ignore next 2 crossings of breakpoint 1.  Continuing.",
        "15",
        "[Inferior 1 (process N) exited normally]",
      ].join("\n"),
    );
  });

  it("continue N after a stop that is not a breakpoint ignores the count", () => {
    const s = createGdbSession(SUM, "5\n");
    s.exec("tbreak 7");
    s.exec("break 9");
    s.exec("run");
    expect(s.exec("continue 2")).toBe(
      [
        "Not stopped at any breakpoint; argument ignored.",
        "Continuing.",
        "",
        "Breakpoint 2, solve (n=5) at sol.cpp:9",
        "9\t  return ans;",
      ].join("\n"),
    );
    s.exec("next");
    expect(s.exec("continue 2")).toMatch(/^Not stopped at any breakpoint; argument ignored\./);
  });

  it("continue N at a watchpoint skips its next N - 1 changes", () => {
    const s = createGdbSession(SUM, "5\n");
    s.exec("break 6");
    s.exec("run");
    s.exec("watch ans");
    s.exec("continue");
    const out = s.exec("continue 2");
    expect(out).toMatch(/^Will ignore next crossing of breakpoint 2\. {2}Continuing\./);
    expect(out).toContain("Old value = 3\nNew value = 6");
    expect(s.exec("print ans")).toBe("$1 = 6");
  });
});
