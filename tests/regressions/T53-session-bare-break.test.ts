// Bug: the T53 session engine answered "break" and "tbreak" without a location
// with the drill parser's hint. gdb 18.1 prints "No default breakpoint address
// now." before run and, with the program stopped, sets the breakpoint at the
// line of the selected frame (listed as "ADDR sol.cpp:L" in info breakpoints).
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

describe("regression T53 session-bare-break", () => {
  it("break and tbreak without a location before run report no default address", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break")).toBe("No default breakpoint address now.");
    expect(s.exec("tbreak")).toBe("No default breakpoint address now.");
  });

  it("break without a location while stopped sets a breakpoint at the current line", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 9");
    s.exec("run");
    expect(s.exec("break")).toBe(
      "Note: breakpoint 1 also set at pc ADDR.\nBreakpoint 2 at ADDR: file sol.cpp, line 9.",
    );
    expect(s.exec("tbreak")).toBe(
      "Note: breakpoints 1 and 2 also set at pc ADDR.\nTemporary breakpoint 3 at ADDR: file sol.cpp, line 9.",
    );
    expect(s.exec("info breakpoints")).toBe(
      [
        "Num     Type           Disp Enb Address            What",
        "1       breakpoint     keep y   ADDR in solve(int) at sol.cpp:9",
        "\tbreakpoint already hit 1 time",
        "2       breakpoint     keep y   ADDR sol.cpp:9",
        "3       breakpoint     del  y   ADDR sol.cpp:9",
      ].join("\n"),
    );
  });
});
