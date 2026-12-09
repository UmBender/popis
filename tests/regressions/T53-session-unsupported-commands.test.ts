// Bug: the T53 session engine printed nothing for commands the drill parser
// knows but the session does not run (set var, catch, quit, gdb ./sol), so the
// person could think "set var" changed the variable. The session answers that
// the command is not part of this drill, as it does for rwatch and awatch.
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

describe("regression T53 session-unsupported-commands", () => {
  it.each([
    ["set var ans = 10", "set var"],
    ["catch throw", "catch"],
    ["quit", "quit"],
  ])("%s is reported as outside the drill", (typed, name) => {
    const s = createGdbSession(SUM, "5\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec(typed)).toBe(`Comando "${name}" não faz parte deste treino.`);
    expect(s.exec("print ans")).toBe("$1 = 0");
  });
});
