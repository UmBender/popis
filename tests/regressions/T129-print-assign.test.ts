// Bug: print <v> = <expr> failed with `unexpected character "="` and left the variable unchanged.
// Like gdb, it must assign the variable in the current scope and print `$N = <new value>`.
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const PROGRAM = [
  "#include <iostream>",
  "using namespace std;",
  "int main() {",
  "  int x = 1;",
  "  return x;",
  "}",
].join("\n");

describe("regression T129 print-assign", () => {
  it("print x = 10 mutates x and prints $1 = 10, then print x prints $2 = 10", () => {
    const s = createGdbSession(PROGRAM, "");
    s.exec("break 5");
    s.exec("run");
    expect(s.exec("print x = 10")).toBe("$1 = 10");
    expect(s.exec("print x")).toBe("$2 = 10");
  });
});
