// Bug: "list" in the T53 session engine always listed around the same line.
// gdb 18.1 continues after the last listed line, says
// 'End of the file was already reached, use "list ." to list the current
// location again' past the end, and lists around the stop after each stop or
// frame change.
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

const END = 'End of the file was already reached, use "list ." to list the current location again';

describe("regression T53 session-list-continues", () => {
  it("list again continues after the last listed line, then reports the end of the file", () => {
    const s = createGdbSession(SUM, "3\n");
    expect(s.exec("list").split("\n")[0]).toBe("6\t  for (int i = 1; i <= n; i++) {");
    expect(s.exec("list")).toBe("16\t}");
    expect(s.exec("list")).toBe(END);
  });

  it("list after a stop lists around the stop line again", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("list");
    s.exec("list");
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("list").split("\n")[0]).toBe("2\tusing namespace std;");
  });

  it("list after up lists around the selected frame and then continues", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 7");
    s.exec("run");
    s.exec("up");
    expect(s.exec("list").split("\n")[0]).toBe("9\t  return ans;");
    expect(s.exec("list")).toBe(END);
    s.exec("kill");
    expect(s.exec("list")).toBe(END);
  });
});
