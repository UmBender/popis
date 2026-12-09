// Bug: the T53 session engine did not run "insp" and "cal", the unique
// prefixes of inspect and call ("unsupported command" or nothing at all).
// gdb 18.1 runs them as print: "insp n" and "cal n" print "$1 = 4".
import { describe, expect, it } from "vitest";
import { createGdbSession } from "../../src/gdb/session";

const PROGRAM = [
  "#include <iostream>",
  "using namespace std;",
  "int main() {",
  "  int n = 4;",
  "  return n;",
  "}",
].join("\n");

describe("regression T53 session-print-prefixes", () => {
  it.each(["insp n", "cal n"])("%s prints like print", (typed) => {
    const s = createGdbSession(PROGRAM, "");
    s.exec("break 5");
    s.exec("run");
    expect(s.exec(typed)).toBe("$1 = 4");
  });
});
