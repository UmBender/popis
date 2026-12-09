// Bug: before run, the T53 session engine crashed on print ("Cannot read
// properties of null"), created displays without printing them, and answered
// "frame 1" with "No stack.". gdb 18.1 reads globals from the executable,
// rejects locals with 'No symbol "x" in current context.' and answers
// "frame 1" with "No registers.".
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

describe("regression T53 session-before-run", () => {
  it("print of a global before run shows its initial value", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    expect(s.exec("print g")).toBe("$1 = 7");
  });

  it("print of a local before run reports no symbol in the current context", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    expect(s.exec("print n")).toBe('No symbol "n" in current context.');
  });

  it("display of a global before run prints it at once", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    expect(s.exec("display g")).toBe("1: g = 7");
  });

  it("display of a local before run reports no symbol and adds no display", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    expect(s.exec("display n")).toBe('No symbol "n" in current context.');
    expect(s.exec("info display")).toBe("There are no auto-display expressions now.");
  });

  it("frame with a number before run reports no registers", () => {
    const s = createGdbSession(GLOBAL, "6\n");
    expect(s.exec("frame 1")).toBe("No registers.");
  });
});
