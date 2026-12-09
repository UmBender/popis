// Bug: the T53 session engine answered a breakpoint on a line without code
// with "No line N in the current file." plus a pending-breakpoint query, and a
// missing function with the query too. gdb 18.1 (confirm off, as the oracle
// runs it) prints only "No compiled code for line N in the current file." and
// 'Function "f" not defined.'.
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

describe("regression T53 session-break-no-code", () => {
  it("break past the last line of code prints No compiled code, without a query", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break 99")).toBe("No compiled code for line 99 in the current file.");
  });

  it("break on a missing function prints only that it is not defined", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("break nosuch")).toBe('Function "nosuch" not defined.');
  });
});
