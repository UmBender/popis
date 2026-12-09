import { describe, expect, it } from "vitest";
import { createGdbSession, maskTranscript } from "./session";

const HEAD = ["#include <iostream>", "using namespace std;", ""];
const SUM = [
  ...HEAD,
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

function sum() {
  return createGdbSession(SUM, "5\n");
}

function src(body: readonly string[]): string {
  return [...HEAD, ...body].join("\n");
}

describe("gdb session engine", () => {
  it("break on a line answers with the masked address, file and line", () => {
    const s = sum();
    expect(s.exec("break 5")).toBe("Breakpoint 1 at ADDR: file sol.cpp, line 5.");
  });

  it("run stops at the breakpoint with the frame line and the source line", () => {
    const s = sum();
    s.exec("break 5");
    const out = s.exec("run");
    expect(out).toContain("Starting program: ./sol");
    expect(out).toContain("Breakpoint 1, solve (n=5) at sol.cpp:5");
    expect(out).toContain("5\t  int ans = 0;");
  });

  it("break on a function stops at its first body line", () => {
    const s = sum();
    expect(s.exec("break solve")).toBe("Breakpoint 1 at ADDR: file sol.cpp, line 5.");
    expect(s.exec("run")).toContain("Breakpoint 1, solve (n=5) at sol.cpp:5");
  });

  it("next prints only the next source line inside the same function", () => {
    const s = sum();
    s.exec("break 5");
    s.exec("run");
    expect(s.exec("next")).toBe("6\t  for (int i = 1; i <= n; i++) {");
  });

  it("step into a call prints the new frame and its line", () => {
    const s = sum();
    s.exec("break 14");
    s.exec("run");
    const out = s.exec("step");
    expect(out).toContain("solve (n=5) at sol.cpp:5");
    expect(out).toContain("5\t  int ans = 0;");
  });

  it("a stepping command before run reports the program is not being run", () => {
    const s = sum();
    expect(s.exec("next")).toBe("The program is not being run.");
  });

  it("an unknown command reports it like gdb", () => {
    const s = sum();
    expect(s.exec("foo")).toBe('Undefined command: "foo".  Try "help".');
  });

  it("continue resumes to the next breakpoint hit", () => {
    const s = sum();
    s.exec("break 7");
    s.exec("run");
    const out = s.exec("continue");
    expect(out).toContain("Continuing.");
    expect(out).toContain("Breakpoint 1, solve (n=5) at sol.cpp:7");
    expect(s.exec("print i")).toBe("$1 = 2");
  });

  it("finish prints the caller location and the returned value as $N shared with print", () => {
    const s = sum();
    s.exec("break 9");
    s.exec("run");
    const out = s.exec("finish");
    expect(out).toContain("Run till exit from #0  solve (n=5) at sol.cpp:9");
    expect(out).toContain("ADDR in main () at sol.cpp:14");
    expect(out).toContain("Value returned is $1 = 15");
    expect(s.exec("print n")).toBe("$2 = 5");
  });

  it("run without breakpoints prints the program output and the masked exit", () => {
    const s = sum();
    const out = s.exec("run");
    expect(out).toContain("15");
    expect(out).toContain("[Inferior 1 (process N) exited normally]");
    expect(s.ended).toBe(true);
  });

  it("a nonzero exit code is printed in two octal digits", () => {
    const s = createGdbSession(src(["int main() {", "  return 3;", "}"]), "");
    expect(s.exec("run")).toContain("[Inferior 1 (process N) exited with code 03]");
  });

  it("a conditional breakpoint stops only when the condition holds", () => {
    const s = sum();
    s.exec("break 7 if i == 3");
    s.exec("run");
    expect(s.exec("print i")).toBe("$1 = 3");
  });

  it("condition on an existing breakpoint prints nothing and filters the stops", () => {
    const s = sum();
    s.exec("break 7");
    expect(s.exec("condition 1 i == 4")).toBe("");
    s.exec("run");
    expect(s.exec("print i")).toBe("$1 = 4");
  });

  it("ignore skips the next crossings of a breakpoint", () => {
    const s = sum();
    s.exec("break 7");
    expect(s.exec("ignore 1 2")).toBe("Will ignore next 2 crossings of breakpoint 1.");
    s.exec("run");
    expect(s.exec("print i")).toBe("$1 = 3");
  });

  it("tbreak stops once and is deleted", () => {
    const s = sum();
    expect(s.exec("tbreak 7")).toBe("Temporary breakpoint 1 at ADDR: file sol.cpp, line 7.");
    expect(s.exec("run")).toContain("Temporary breakpoint 1, solve (n=5) at sol.cpp:7");
    expect(s.exec("continue")).toContain("[Inferior 1 (process N) exited normally]");
  });

  it("watch reports old and new values on each change", () => {
    const s = sum();
    s.exec("break 6");
    s.exec("run");
    expect(s.exec("watch ans")).toBe("Hardware watchpoint 2: ans");
    const out = s.exec("continue");
    expect(out).toContain("Hardware watchpoint 2: ans");
    expect(out).toContain("Old value = 0");
    expect(out).toContain("New value = 1");
    expect(s.exec("continue")).toContain("New value = 3");
  });

  it("a watchpoint is deleted when its variable leaves scope", () => {
    const s = sum();
    s.exec("break 6");
    s.exec("run");
    s.exec("watch ans");
    for (let i = 0; i < 5; i++) s.exec("continue");
    const out = s.exec("continue");
    expect(out).toContain("Watchpoint 2 deleted because the program has left the block in");
    expect(out).toContain("main () at sol.cpp:14");
  });

  it("until and advance run to a later line of the frame", () => {
    const a = sum();
    a.exec("break 5");
    a.exec("run");
    const adv = a.exec("advance 9");
    expect(adv).toContain("solve (n=5) at sol.cpp:9");
    expect(adv).toContain("9\t  return ans;");
    const u = sum();
    u.exec("break 5");
    u.exec("run");
    expect(u.exec("until 9")).toContain("9\t  return ans;");
  });

  it("up, down and frame select frames and refuse past the ends", () => {
    const s = sum();
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("down")).toBe("Bottom (innermost) frame selected; you cannot go down.");
    const up = s.exec("up");
    expect(up).toContain("#1  ADDR in main () at sol.cpp:14");
    expect(up).toContain('14\t  cout << solve(n) << "\\n";');
    expect(s.exec("print n")).toBe("$1 = 5");
    expect(s.exec("up")).toBe("Initial frame selected; you cannot go up.");
    expect(s.exec("down")).toContain("#0  solve (n=5) at sol.cpp:7");
    expect(s.exec("frame 1")).toContain("#1  ADDR in main () at sol.cpp:14");
  });

  it("display prints at once and again after each stop", () => {
    const s = sum();
    s.exec("break 7");
    s.exec("run");
    expect(s.exec("display ans")).toBe("1: ans = 0");
    expect(s.exec("next")).toContain("1: ans = 1");
  });

  it("a crash in recursion without base case reports SIGSEGV and bt shows the frames", () => {
    const s = createGdbSession(
      src(["int f(int n) {", "  return f(n + 1) + 1;", "}", "int main() {", "  return f(0);", "}"]),
      "",
    );
    expect(s.exec("run")).toContain("Program received signal SIGSEGV, Segmentation fault.");
    expect(s.exec("bt")).toMatch(/^#0 {2}.*f \(n=\d+\) at sol\.cpp:5/);
  });

  it("an integer division by zero reports SIGFPE", () => {
    const s = createGdbSession(
      src(["int main() {", "  int z = 0;", "  int q = 10 / z;", "  return q;", "}"]),
      "",
    );
    expect(s.exec("run")).toContain("Program received signal SIGFPE, Arithmetic exception.");
  });

  it("commandCount counts the non-empty lines executed", () => {
    const s = sum();
    s.exec("break 5");
    s.exec("");
    s.exec("run");
    expect(s.commandCount).toBe(2);
  });
});

describe("maskTranscript", () => {
  it("masks addresses, the process number and the program path", () => {
    expect(
      maskTranscript(
        [
          "Breakpoint 1 at 0x1189: file sol.cpp, line 5.",
          "Starting program: /tmp/oracle/sol ",
          "[Inferior 1 (process 12345) exited normally]",
        ].join("\n"),
      ),
    ).toBe(
      [
        "Breakpoint 1 at ADDR: file sol.cpp, line 5.",
        "Starting program: ./sol",
        "[Inferior 1 (process N) exited normally]",
      ].join("\n"),
    );
  });
});
