// Bug: the T53 session engine set a breakpoint where others already were
// without gdb's note. gdb 18.1 prints "Note: breakpoint 1 also set at pc ADDR."
// (or "breakpoints 1 (disabled), 2 and 3") before the new breakpoint's line.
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

describe("regression T53 session-break-note", () => {
  it("a second breakpoint on a line notes the first one", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    expect(s.exec("tbreak 7")).toBe(
      "Note: breakpoint 1 also set at pc ADDR.\nTemporary breakpoint 2 at ADDR: file sol.cpp, line 7.",
    );
  });

  it("the note names every breakpoint there and marks the disabled ones", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("tbreak 7");
    s.exec("disable 1");
    expect(s.exec("break 7")).toBe(
      "Note: breakpoints 1 (disabled) and 2 also set at pc ADDR.\nBreakpoint 3 at ADDR: file sol.cpp, line 7.",
    );
    expect(s.exec("break 7")).toBe(
      "Note: breakpoints 1 (disabled), 2 and 3 also set at pc ADDR.\nBreakpoint 4 at ADDR: file sol.cpp, line 7.",
    );
  });

  it("a function breakpoint notes a line breakpoint on its first line", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 5");
    expect(s.exec("break solve")).toBe(
      "Note: breakpoint 1 also set at pc ADDR.\nBreakpoint 2 at ADDR: file sol.cpp, line 5.",
    );
  });
});
