// Bug: when several breakpoints shared a line, the T53 session engine counted
// the hit only on the first one. gdb 18.1 counts it on every enabled breakpoint
// there whose condition holds (each spends its own ignore count) and names the
// lowest number in the stop.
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

describe("regression T53 session-shared-line-hits", () => {
  it("every breakpoint on the line counts the hit", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("break 7");
    expect(s.exec("run")).toContain("Breakpoint 1, solve (n=3) at sol.cpp:7");
    expect(s.exec("info breakpoints")).toBe(
      [
        "Num     Type           Disp Enb Address            What",
        "1       breakpoint     keep y   ADDR in solve(int) at sol.cpp:7",
        "\tbreakpoint already hit 1 time",
        "2       breakpoint     keep y   ADDR in solve(int) at sol.cpp:7",
        "\tbreakpoint already hit 1 time",
      ].join("\n"),
    );
  });

  it("a breakpoint ignored on a shared line lets the other one stop", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("break 7 if i == 2");
    s.exec("ignore 1 5");
    expect(s.exec("run")).toContain("Breakpoint 2, solve (n=3) at sol.cpp:7");
    expect(s.exec("print i")).toBe("$1 = 2");
    expect(s.exec("info breakpoints")).toContain(
      "\tbreakpoint already hit 2 times\n\tignore next 3 hits",
    );
  });
});
