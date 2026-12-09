// Bug: when a function returned, the T53 session engine reported only the
// first of its watchpoints leaving scope. gdb 18.1 deletes and reports every
// watchpoint of the frame, in order.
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

describe("regression T53 session-watch-scope-all", () => {
  it("every watchpoint of a returning frame is reported as deleted", () => {
    const s = createGdbSession(SUM, "1\n");
    s.exec("break 7");
    s.exec("run");
    s.exec("watch ans");
    s.exec("watch n");
    s.exec("delete 1");
    s.exec("continue");
    expect(s.exec("continue")).toBe(
      [
        "Continuing.",
        "",
        "Watchpoint 2 deleted because the program has left the block in",
        "which its expression is valid.",
        "",
        "Watchpoint 3 deleted because the program has left the block in",
        "which its expression is valid.",
        "ADDR in main () at sol.cpp:14",
        '14\t  cout << solve(n) << "\\n";',
      ].join("\n"),
    );
  });
});
