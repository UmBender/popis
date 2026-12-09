// Bug: when a watchpoint fired at the start of a line with a breakpoint, the
// T53 session engine printed only the watchpoint and a plain location. gdb
// 18.1 reports both: the watchpoint, then "Breakpoint N, ..." and the line.
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const GLOBAL = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int g = 7;",
  "int half(int x) {",
  "  if (x % 2 == 0) {",
  "    return x / 2;",
  "  } else {",
  "    return 3 * x + 1;",
  "  }",
  "}",
  "int main() {",
  "  int n;",
  "  cin >> n;",
  "  int z = 0;",
  "  g = half(n);",
  '  cout << g << "\\n";',
  "  return z;",
  "}",
].join("\n");

describe("regression T53 session-watch-and-breakpoint", () => {
  it("a watchpoint firing on a breakpoint line reports the breakpoint too", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    s.exec("watch g");
    s.exec("break 17");
    expect(s.exec("run")).toBe(
      [
        "Starting program: ./sol",
        "",
        "Hardware watchpoint 1: g",
        "",
        "Old value = 7",
        "New value = 3",
        "",
        "Breakpoint 2, main () at sol.cpp:17",
        '17\t  cout << g << "\\n";',
      ].join("\n"),
    );
  });
});
