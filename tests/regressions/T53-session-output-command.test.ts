// Bug: the T53 session engine sent "output" to the print evaluator, which
// answered 'unsupported command "output n"'. gdb 18.1 prints the value alone,
// without "$N = ", and reports unknown names like print does.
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

describe("regression T53 session-output-command", () => {
  it("output before run reports an unknown local like print", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("output n")).toBe('No symbol "n" in current context.');
  });

  it("output while stopped prints the value without a history number", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("output ans")).toBe("0");
    expect(s.exec("print ans")).toBe("$1 = 0");
  });
});
