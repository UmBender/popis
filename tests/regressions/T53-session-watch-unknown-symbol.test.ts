// Bug: watch on an unknown name printed the evaluator's 'unknown symbol "x"'.
// gdb 18.1 prints 'No symbol "x" in current context.', as print does.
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

describe("regression T53 session-watch-unknown-symbol", () => {
  it("watch on an unknown name while running reports no symbol in the current context", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("watch nosuch")).toBe('No symbol "nosuch" in current context.');
  });

  it("watch on a local before run reports no symbol in the current context", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("watch ans")).toBe('No symbol "ans" in current context.');
  });
});
