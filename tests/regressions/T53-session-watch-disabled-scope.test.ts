// Bug: the T53 session engine dropped a disabled watchpoint silently when its
// frame returned. gdb 18.1 deletes it with "Watchpoint N deleted because the
// program has left the block / in which its expression is valid." and goes on
// running; when an enabled watchpoint of the same frame stops the program, the
// disabled one is reported at the next resume, and enabling it reports it twice.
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

const DISABLED = [
  "Watchpoint 2 deleted because the program has left the block",
  "in which its expression is valid.",
];

function atReturn() {
  const s = createGdbSession(SUM, "1\n");
  s.exec("break 9");
  s.exec("run");
  return s;
}

describe("regression T53 session-watch-disabled-scope", () => {
  it("a disabled watchpoint leaving scope is reported and the program runs on", () => {
    const s = atReturn();
    s.exec("watch n");
    s.exec("disable 2");
    expect(s.exec("continue")).toBe(
      ["Continuing.", ...DISABLED, "1", "[Inferior 1 (process N) exited normally]"].join("\n"),
    );
  });

  it("two disabled watchpoints of the frame are reported in order", () => {
    const s = atReturn();
    s.exec("watch n");
    s.exec("watch ans");
    s.exec("disable 2 3");
    expect(s.exec("continue")).toBe(
      [
        "Continuing.",
        ...DISABLED,
        "Watchpoint 3 deleted because the program has left the block",
        "in which its expression is valid.",
        "1",
        "[Inferior 1 (process N) exited normally]",
      ].join("\n"),
    );
  });

  it("a disabled watchpoint is reported at the next resume after an enabled one stops", () => {
    const s = atReturn();
    s.exec("watch n");
    s.exec("watch ans");
    s.exec("disable 2");
    expect(s.exec("continue")).toContain("Watchpoint 3 deleted");
    expect(s.exec("info breakpoints")).toContain("2       hw watchpoint  keep n");
    expect(s.exec("continue")).toBe(
      ["Continuing.", ...DISABLED, "1", "[Inferior 1 (process N) exited normally]"].join("\n"),
    );
  });

  it("enabling a disabled watchpoint whose frame is gone reports it twice and deletes it", () => {
    const s = atReturn();
    s.exec("watch n");
    s.exec("watch ans");
    s.exec("disable 2");
    s.exec("continue");
    expect(s.exec("enable 2")).toBe([...DISABLED, ...DISABLED].join("\n"));
    expect(s.exec("next")).toBe("1\n15\t  return 0;");
  });
});
