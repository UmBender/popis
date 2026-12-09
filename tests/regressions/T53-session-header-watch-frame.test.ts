// Bug: after a watchpoint stopped in a for header, bt and frame showed the
// body line (11) and the init write was shown in the middle of the line.
// gdb 18.1 shows the header line (10); the init write stops at the start of
// the line ("main () at sol.cpp:10") and only the step write ("i++") in the
// middle ("ADDR in main () ...").
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const HEADER = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "void show(int v) {",
  '  cout << v << "\\n";',
  "}",
  "int main() {",
  "  int i = 5;",
  "  int s = 0;",
  "  for (i = 0; i < 3; i++) {",
  "    s += i;",
  "  }",
  "  show(s);",
  "  return 0;",
  "}",
].join("\n");

function watched() {
  const s = createGdbSession(HEADER, "");
  s.exec("break 9");
  s.exec("run");
  s.exec("watch i");
  return s;
}

describe("regression T53 session-header-watch-frame", () => {
  it("the init write of a for header stops at the start of the header line", () => {
    const s = watched();
    expect(s.exec("continue")).toBe(
      [
        "Continuing.",
        "",
        "Hardware watchpoint 2: i",
        "",
        "Old value = 5",
        "New value = 0",
        "main () at sol.cpp:10",
        "10\t  for (i = 0; i < 3; i++) {",
      ].join("\n"),
    );
    expect(s.exec("bt")).toBe("#0  main () at sol.cpp:10");
    expect(s.exec("frame")).toBe("#0  main () at sol.cpp:10\n10\t  for (i = 0; i < 3; i++) {");
  });

  it("the step write of a for header stops in the middle of the header line", () => {
    const s = watched();
    s.exec("continue");
    expect(s.exec("continue")).toContain("New value = 1\nADDR in main () at sol.cpp:10\n");
    expect(s.exec("bt")).toBe("#0  ADDR in main () at sol.cpp:10");
  });
});
