// Bug: delete, disable and enable with a breakpoint number that does not
// exist, and undisplay with a missing display number, printed nothing in the
// T53 session engine. gdb 18.1 prints "No breakpoint number N." and
// "No display number N.".
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const PROGRAM = [
  "#include <iostream>",
  "using namespace std;",
  "",
  "int main() {",
  "  int n = 3;",
  "  return n - 3;",
  "}",
].join("\n");

describe("regression T53 session-unknown-numbers", () => {
  it("delete, disable and enable of a missing breakpoint report its number", () => {
    const s = createGdbSession(PROGRAM, "");
    s.exec("break 5");
    expect(s.exec("delete 7")).toBe("No breakpoint number 7.");
    expect(s.exec("disable 7")).toBe("No breakpoint number 7.");
    expect(s.exec("enable 7")).toBe("No breakpoint number 7.");
  });

  it("undisplay of a missing display reports its number", () => {
    const s = createGdbSession(PROGRAM, "");
    expect(s.exec("undisplay 4")).toBe("No display number 4.");
  });
});
