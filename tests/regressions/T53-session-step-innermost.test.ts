// Bug: after "up", next and until stepped in the selected outer frame and ran
// to main. gdb 18.1 steps in the innermost frame: from line 7 of solve both
// stop at line 6.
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

describe("regression T53 session-step-innermost", () => {
  it("next after up steps in the innermost frame", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    s.exec("up");
    expect(s.exec("next")).toBe("6\t  for (int i = 1; i <= n; i++) {");
  });

  it("until without argument after up steps in the innermost frame", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    s.exec("up");
    expect(s.exec("until")).toBe("6\t  for (int i = 1; i <= n; i++) {");
  });
});
