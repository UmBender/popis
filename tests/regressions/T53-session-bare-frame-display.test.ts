// Bug: the T53 session engine rejected "frame" and "display" without an
// argument with the drill parser's hints. gdb 18.1 prints the selected frame
// for "frame"/"f" ("No stack." before run) and shows every display again for
// "display".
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

function stopped() {
  const s = createGdbSession(SUM, "3\n");
  s.exec("break 7");
  s.exec("run");
  return s;
}

describe("regression T53 session-bare-frame-display", () => {
  it("frame without a number before run reports no stack", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("frame")).toBe("No stack.");
  });

  it("frame without a number prints the selected frame and its line", () => {
    const s = stopped();
    expect(s.exec("frame")).toBe("#0  solve (n=3) at sol.cpp:7\n7\t    ans += i;");
    s.exec("up");
    expect(s.exec("f")).toBe('#1  ADDR in main () at sol.cpp:14\n14\t  cout << solve(n) << "\\n";');
  });

  it("display without an expression shows every display again", () => {
    const s = stopped();
    s.exec("display ans");
    expect(s.exec("display")).toBe("1: ans = 0");
  });

  it("display without an expression and no displays prints nothing", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("display")).toBe("");
  });
});
