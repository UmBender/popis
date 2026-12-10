// Bug: the T53 session engine accepted rwatch and awatch but stored them as
// disabled write watchpoints, so they never stopped and info breakpoints
// listed them wrong. Since T126 (ADR-T126-1) the engine sees reads: each
// command sets an enabled watchpoint listed with gdb's own type.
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

describe("regression T53 session-read-watch", () => {
  it("rwatch and awatch set enabled watchpoints listed with their own type", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("rwatch ans")).toBe("Hardware read watchpoint 2: ans");
    expect(s.exec("awatch ans")).toBe("Hardware access (read/write) watchpoint 3: ans");
    expect(s.exec("info breakpoints")).not.toContain("hw watchpoint");
  });
});
