// Bug: the T53 session engine accepted rwatch and awatch but stored them as
// disabled write watchpoints, so they never stopped and info breakpoints
// listed them wrong. The engine does not simulate reads: it must say the
// command is not part of the drill instead of pretending.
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
  it("rwatch says it is not part of the drill and sets nothing", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("rwatch ans")).toBe('Comando "rwatch" não faz parte deste treino.');
    expect(s.exec("awatch ans")).toBe('Comando "awatch" não faz parte deste treino.');
    expect(s.exec("info breakpoints")).not.toContain("watchpoint");
  });
});
