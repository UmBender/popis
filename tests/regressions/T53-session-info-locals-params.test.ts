// Bug: info locals in a function listed its parameters after the locals
// ("i = 2", "ans = 1", "n = 3"). gdb 18.1 lists only the locals; parameters
// belong to info args.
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

describe("regression T53 session-info-locals-params", () => {
  it("info locals inside solve lists the locals of the open blocks, innermost first", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    s.exec("continue");
    expect(s.exec("info locals")).toBe("i = 2\nans = 1");
  });
});
