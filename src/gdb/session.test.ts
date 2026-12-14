import { describe, expect, it } from "vitest";
import type { GdbCommandExercise } from "./curriculum";
import { U8_MUDAR } from "./curriculum/u8-mudar";
import {
  createGdbSession,
  executeLessonCommand,
  isExecutableExercise,
  maskTranscript,
} from "./session";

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
    expect(s.exec("bt")).toMatch(/^#0 {2}.*f \(n=.*\) at sol\.cpp:4/);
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

const FACT = src([
  "int fact(int n) {",
  "  if (n <= 1) {",
  "    return 1;",
  "  }",
  "  return n * fact(n - 1);",
  "}",
  "int main() {",
  "  int n;",
  "  cin >> n;",
  '  cout << fact(n) << "\\n";',
  "  return 0;",
  "}",
]);

const VOID = src([
  "int total = 0;",
  "void add(int x) {",
  "  total += x;",
  "}",
  "int main() {",
  "  int k = 2;",
  "  add(k);",
  "  add(3);",
  '  cout << total << "\\n";',
  "  return 0;",
  "}",
]);

const SEGV = src([
  "int f(int n) {",
  "  return f(n + 1) + 1;",
  "}",
  "int main() {",
  "  return f(0);",
  "}",
]);

/** Breaks at `line` of SUM (n = 5) and runs. */
function sumAt(line: number) {
  const s = sum();
  s.exec(`break ${String(line)}`);
  s.exec("run");
  return s;
}

describe("gdb session engine corners (checked against gdb 18.1)", () => {
  it.each([
    ["i == 3", [3]],
    ["i != 3", [1, 2, 4, 5]],
    ["i <= 2", [1, 2]],
    ["i >= 4", [4, 5]],
    ["i < 2", [1]],
    ["i > 4", [5]],
    ["i >= 2 && i != 4", [2, 3, 5]],
    ["i < 2 || i > 4", [1, 5]],
    ["i - 3", [1, 2, 4, 5]],
  ])("a breakpoint with condition %s stops for i in %j", (cond, stops) => {
    const s = sum();
    s.exec(`break 7 if ${cond}`);
    const seen: string[] = [];
    let out = s.exec("run");
    while (!s.ended) {
      seen.push(s.exec("print i").replace(/^\$\d+ = /, ""));
      out = s.exec("continue");
    }
    expect(out).toContain("exited normally");
    expect(seen).toEqual(stops.map(String));
  });

  it("continue after a signal terminates the program and leaves no stack", () => {
    const s = createGdbSession(SEGV, "");
    s.exec("run");
    expect(s.exec("continue")).toBe(
      [
        "Continuing.",
        "",
        "Program terminated with signal SIGSEGV, Segmentation fault.",
        "The program no longer exists.",
      ].join("\n"),
    );
    expect(s.exec("bt")).toBe("No stack.");
    expect(s.exec("info locals")).toBe("No frame selected.");
  });

  it("finish from a function called as a statement prints the next line and no value", () => {
    const s = createGdbSession(VOID, "");
    s.exec("break 6");
    s.exec("run");
    expect(s.exec("finish")).toBe(
      [
        "Run till exit from #0  add (x=2) at sol.cpp:6",
        "main () at sol.cpp:11",
        "11\t  add(3);",
      ].join("\n"),
    );
  });

  it("until and advance to an earlier line stop where the frame returns", () => {
    for (const cmd of ["until 5", "advance 5"]) {
      const s = sumAt(9);
      expect(s.exec(cmd)).toBe('ADDR in main () at sol.cpp:14\n14\t  cout << solve(n) << "\\n";');
      expect(s.exec("print n")).toBe("$1 = 5");
    }
  });

  it("commands that need a process answer like gdb before run", () => {
    const s = sum();
    const table: [string, string][] = [
      ["up", "No stack."],
      ["down", "No stack."],
      ["bt", "No stack."],
      ["frame 1", "No registers."],
      ["info locals", "No frame selected."],
      ["info args", "No frame selected."],
      ["finish", "The program is not being run."],
      ["until 9", "The program is not being run."],
      ["advance 9", "The program is not being run."],
      ["continue", "The program is not being run."],
      ["kill", "The program is not being run."],
      ["info display", "There are no auto-display expressions now."],
    ];
    for (const [cmd, out] of table) expect(s.exec(cmd), cmd).toBe(out);
  });

  it("finish and up in main refuse like gdb", () => {
    const s = sumAt(13);
    expect(s.exec("finish")).toBe('"finish" not meaningful in the outermost frame.');
    expect(s.exec("up")).toBe("Initial frame selected; you cannot go up.");
  });

  it("bt with a count, up and down by more than one frame and frame past the top", () => {
    const s = createGdbSession(FACT, "4\n");
    s.exec("break 5");
    s.exec("run");
    for (let i = 0; i < 3; i++) s.exec("continue");
    expect(s.exec("bt 2")).toBe(
      [
        "#0  fact (n=1) at sol.cpp:5",
        "#1  ADDR in fact (n=2) at sol.cpp:8",
        "(More stack frames follow...)",
      ].join("\n"),
    );
    expect(s.exec("up 2")).toBe(
      "#2  ADDR in fact (n=3) at sol.cpp:8\n8\t  return n * fact(n - 1);",
    );
    expect(s.exec("up 5")).toBe(
      '#4  ADDR in main () at sol.cpp:13\n13\t  cout << fact(n) << "\\n";',
    );
    expect(s.exec("up")).toBe("Initial frame selected; you cannot go up.");
    expect(s.exec("down 5")).toBe("#0  fact (n=1) at sol.cpp:5\n5\t  if (n <= 1) {");
    expect(s.exec("down")).toBe("Bottom (innermost) frame selected; you cannot go down.");
    expect(s.exec("frame 9")).toBe("No frame at level 9.");
  });

  it("whatis, ptype, output, inspect, call and info args and locals", () => {
    const s = sumAt(7);
    expect(s.exec("whatis i")).toBe("type = int");
    expect(s.exec("ptype ans")).toBe("type = int");
    expect(s.exec("output i")).toBe("1");
    expect(s.exec("output nope")).toBe('No symbol "nope" in current context.');
    expect(s.exec("info args")).toBe("n = 5");
    expect(s.exec("info locals")).toBe("i = 1\nans = 0");
    expect(s.exec("print nope")).toBe('No symbol "nope" in current context.');
    expect(s.exec("inspect n")).toBe("$1 = 5");
    expect(s.exec("call n + 1")).toBe("$2 = 6");
  });

  it("info args and locals report frames without them", () => {
    const s = createGdbSession(VOID, "");
    s.exec("break 6");
    s.exec("run");
    expect(s.exec("info locals")).toBe("No locals.");
    s.exec("up");
    expect(s.exec("info args")).toBe("No arguments.");
    expect(s.exec("info locals")).toBe("k = 2");
    expect(s.exec("print total")).toBe("$1 = 0");
  });

  it("condition, ignore and enable report missing breakpoints and ignore counts", () => {
    const s = sum();
    s.exec("break 7");
    s.exec("break 9");
    expect(s.exec("condition 5 i == 1")).toBe("No breakpoint number 5.");
    expect(s.exec("ignore 5 1")).toBe("No breakpoint number 5.");
    expect(s.exec("ignore 1 0")).toBe("Will stop next time breakpoint 1 is reached.");
    expect(s.exec("ignore 1 1")).toBe("Will ignore next crossing of breakpoint 1.");
    expect(s.exec("info breakpoints")).toBe(
      [
        "Num     Type           Disp Enb Address            What",
        "1       breakpoint     keep y   ADDR in solve(int) at sol.cpp:7",
        "\tignore next 1 hits",
        "2       breakpoint     keep y   ADDR in solve(int) at sol.cpp:9",
      ].join("\n"),
    );
    s.exec("run");
    s.exec("disable 1");
    expect(s.exec("enable 7")).toBe("No breakpoint number 7.");
    expect(s.exec("info breakpoints")).toContain("1       breakpoint     keep n   ADDR");
    expect(s.exec("continue")).toContain("Breakpoint 2, solve (n=5) at sol.cpp:9");
  });

  it("info breakpoints lists watchpoints with their hits and enabled state", () => {
    const s = createGdbSession(SUM, "3\n");
    s.exec("break 6");
    s.exec("run");
    s.exec("watch ans");
    s.exec("continue");
    s.exec("disable 2");
    expect(s.exec("info breakpoints")).toBe(
      [
        "Num     Type           Disp Enb Address            What",
        "1       breakpoint     keep y   ADDR in solve(int) at sol.cpp:6",
        "\tbreakpoint already hit 1 time",
        "2       hw watchpoint  keep n                      ans",
        "\tbreakpoint already hit 1 time",
      ].join("\n"),
    );
    s.exec("enable 2");
    expect(s.exec("continue")).toContain("New value = 3");
  });

  it("start stops at main once and kill ends the process", () => {
    const s = sum();
    const out = s.exec("start");
    expect(out).toContain("Temporary breakpoint 1 at ADDR: file sol.cpp, line 13.");
    expect(out).toContain("Temporary breakpoint 1, main () at sol.cpp:13");
    expect(s.exec("next")).toBe('14\t  cout << solve(n) << "\\n";');
    expect(s.exec("kill")).toBe("[Inferior 1 (process N) killed]");
    expect(s.ended).toBe(true);
    expect(s.exec("kill")).toBe("The program is not being run.");
  });

  it("info display, undisplay by number and undisplay of all", () => {
    const s = sumAt(7);
    s.exec("display ans");
    s.exec("display i");
    expect(s.exec("info display")).toBe(
      [
        "Auto-display expressions now in effect:",
        "Num Enb Expression",
        "1:   y  ans",
        "2:   y  i",
      ].join("\n"),
    );
    expect(s.exec("undisplay 1")).toBe("");
    expect(s.exec("undisplay 7")).toBe("No display number 7.");
    expect(s.exec("next")).toBe("6\t  for (int i = 1; i <= n; i++) {\n2: i = 1");
    expect(s.exec("undisplay")).toBe("");
    expect(s.exec("info display")).toBe("There are no auto-display expressions now.");
    expect(s.exec("display nope")).toBe('No symbol "nope" in current context.');
  });

  it("until and advance to a missing location report it while running", () => {
    const s = sumAt(7);
    expect(s.exec("until 99")).toBe("No compiled code for line 99 in the current file.");
    expect(s.exec("advance nosuch")).toBe('Function "nosuch" not defined.');
  });

  it("watch of an unknown name reports it", () => {
    expect(sum().exec("watch nope")).toBe('No symbol "nope" in current context.');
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

// Transcripts from the real gdb (g++ -g -O0, the two-pointers program as sol.cpp).
const TWO = src([
  "int main() {",
  "  int a[6] = {2, 3, 1, 2, 4, 3};",
  "  int n = 6, limit = 7;",
  "  int l = 0, cur = 0, best = 0;",
  "  for (int r = 0; r < n; ++r) {",
  "    cur += a[r];",
  "    while (cur > limit) {",
  "      cur -= a[l];",
  "      ++l;",
  "    }",
  "    if (r - l + 1 > best) {",
  "      best = r - l + 1;",
  "    }",
  "  }",
  '  cout << best << "\\n";',
  "  return 0;",
  "}",
]).replace("\n\nint main", "\nint main");

function two() {
  const s = createGdbSession(TWO, "");
  s.exec("break 8");
  s.exec("run");
  return s;
}

describe("T126 set var, rwatch and awatch", () => {
  it("set var prints nothing and the next print shows the new value", () => {
    const s = two();
    expect(s.exec("set var limit = 10")).toBe("");
    expect(s.exec("print limit")).toBe("$1 = 10");
  });

  it("set var on an unknown name reports gdb's missing symbol", () => {
    const s = two();
    expect(s.exec("set var foo = 1")).toBe('No symbol "foo" in current context.');
  });

  it("set var changes how the program runs on", () => {
    const s = two();
    s.exec("set var limit = 10");
    s.exec("delete");
    expect(s.exec("continue")).toMatch(/^4$/m);
  });

  it("set var on a watched variable does not count as a stop of its watch", () => {
    const s = two();
    s.exec("watch limit");
    s.exec("set var limit = 10");
    s.exec("delete 1");
    expect(s.exec("continue")).not.toContain("Old value");
  });

  it("rwatch stops in the middle of the line that reads the variable", () => {
    const s = two();
    expect(s.exec("rwatch limit")).toBe("Hardware read watchpoint 2: limit");
    const out = maskTranscript(s.exec("continue"));
    expect(out).toContain(
      [
        "Hardware read watchpoint 2: limit",
        "",
        "Value = 7",
        "ADDR in main () at sol.cpp:9",
        "9\t    while (cur > limit) {",
      ].join("\n"),
    );
    expect(out.endsWith("9\t    while (cur > limit) {")).toBe(true);
  });

  it("awatch reports a read-and-write line as a change, then a read as a value", () => {
    const s = two();
    s.exec("continue");
    expect(s.exec("awatch cur")).toBe("Hardware access (read/write) watchpoint 2: cur");
    expect(maskTranscript(s.exec("continue"))).toContain(
      [
        "Hardware access (read/write) watchpoint 2: cur",
        "",
        "Old value = 2",
        "New value = 5",
        "main () at sol.cpp:9",
        "9\t    while (cur > limit) {",
      ].join("\n"),
    );
    expect(maskTranscript(s.exec("continue"))).toContain(
      [
        "Hardware access (read/write) watchpoint 2: cur",
        "",
        "Value = 5",
        "ADDR in main () at sol.cpp:9",
        "9\t    while (cur > limit) {",
      ].join("\n"),
    );
  });

  it("info breakpoints lists read and access watchpoints with gdb's types", () => {
    const s = two();
    s.exec("rwatch limit");
    s.exec("awatch cur");
    const out = s.exec("info breakpoints");
    expect(out).toContain("2       read watchpoint keep y                      limit");
    expect(out).toContain("3       acc watchpoint  keep y                      cur");
  });

  it("unit 8 exercises run their canonical command", () => {
    const lesson = U8_MUDAR.lessons.find((l) => l.id === "u8-set-var")!;
    const executable = lesson.exercises.filter(isExecutableExercise);
    expect(executable).toHaveLength(2);
    for (const exercise of executable) {
      const out = executeLessonCommand(exercise as GdbCommandExercise, exercise.canonical);
      expect(out).not.toBeNull();
      expect(out).not.toContain("não faz parte deste treino");
    }
  });
});

describe("T126 edges of set var and read watchpoints", () => {
  it.each(["set var a[0] = 9", "set var a = 3"])("%s is outside the drill", (typed) => {
    expect(two().exec(typed)).toBe('Comando "set var" não faz parte deste treino.');
  });

  it("set var with an unknown name in the value reports gdb's missing symbol", () => {
    expect(two().exec("set var limit = foo")).toBe('No symbol "foo" in current context.');
  });

  it("set var on a global before run says the program is not running", () => {
    const s = createGdbSession(src(["int g = 1;", "int main() {", "  return g;", "}"]), "");
    expect(s.exec("set var g = 2")).toBe("The program is not being run.");
  });

  it("rwatch on a constant sets nothing", () => {
    const s = two();
    expect(s.exec("rwatch 5")).toBe('Comando "rwatch" não faz parte deste treino.');
    expect(s.exec("info breakpoints")).not.toContain("read watchpoint");
  });

  it("rwatch skips ignored reads and stays quiet on a write", () => {
    const s = two();
    s.exec("delete");
    s.exec("rwatch limit");
    s.exec("ignore 2 100");
    expect(s.exec("continue")).not.toContain("Value =");
  });

  it("rwatch on a value passed to a function stops inside the call", () => {
    const code = src([
      "int id(int v) {",
      "  return v;",
      "}",
      "int main() {",
      "  int x = 4;",
      "  int y = id(x);",
      "  return y - 4;",
      "}",
    ]);
    const s = createGdbSession(code, "");
    s.exec("break 9");
    s.exec("run");
    s.exec("rwatch x");
    const out = s.exec("continue");
    expect(out).toContain("Value = 4\nid (v=4) at sol.cpp:5");
  });
});

describe("T129 print assignment", () => {
  it("print and p assign the variable, increment history, and print the new value", () => {
    const s = two();
    expect(s.exec("print limit = 10")).toBe("$1 = 10");
    expect(s.exec("p limit = limit + 2")).toBe("$2 = 12");
    expect(s.exec("print limit")).toBe("$3 = 12");
  });

  it("print prefixes and format specifiers work with assignment", () => {
    const s = two();
    expect(s.exec("insp limit = 10")).toBe("$1 = 10");
    expect(s.exec("print/x limit = 15")).toBe("$2 = 0xf");
  });

  it("print assignment changes how the program continues and stays quiet for watch", () => {
    const s = two();
    s.exec("watch limit");
    expect(s.exec("print limit = 10")).toBe("$1 = 10");
    s.exec("delete 1");
    const out = s.exec("continue");
    expect(out).not.toContain("Old value");
    expect(out).toMatch(/^4$/m);
  });

  it("char literal containing = on the rhs assigns properly", () => {
    const s = createGdbSession(src(["int main() {", "  char c = 'a';", "  return c;", "}"]), "");
    s.exec("break 5");
    s.exec("run");
    expect(s.exec("print c = '='")).toBe("$1 = 61 '='");
    expect(s.exec("print c")).toBe("$2 = 61 '='");
  });

  it.each(["print limit == 7", "print limit != 7", "print limit <= 7", "print limit >= 7"])(
    "%s does not treat comparison operators as assignment",
    (typed) => {
      const s = two();
      const out = s.exec(typed);
      expect(out).not.toMatch(/^\$1 =/);
      expect(s.exec("print limit")).toBe("$1 = 7");
    },
  );

  it("reports missing symbol without advancing history", () => {
    const s = two();
    expect(s.exec("print foo = 1")).toBe('No symbol "foo" in current context.');
    expect(s.exec("print limit = foo")).toBe('No symbol "foo" in current context.');
    expect(s.exec("print limit")).toBe("$1 = 7");
  });

  it("reports not running when assigning a global before run", () => {
    const s = createGdbSession(src(["int g = 1;", "int main() {", "  return g;", "}"]), "");
    expect(s.exec("print g = 2")).toBe("The program is not being run.");
    expect(s.exec("print g")).toBe("$1 = 1");
  });

  it.each(["print a[0] = 9", "print a = 3", "print 5 = 10"])(
    "%s refuses non-scalar or non-variable targets without advancing history",
    (typed) => {
      const s = two();
      expect(s.exec(typed)).toBe('Comando "print" não faz parte deste treino.');
      expect(s.exec("print limit")).toBe("$1 = 7");
    },
  );

  it("unit 8 executable exercises accept print assignment via executeLessonCommand", () => {
    const lesson = U8_MUDAR.lessons.find((l) => l.id === "u8-set-var")!;
    const executable = lesson.exercises.filter(isExecutableExercise);
    expect(executable).toHaveLength(2);
    for (const exercise of executable) {
      const printCmd = exercise.canonical.replace(/^set var\s+/, "print ");
      const out = executeLessonCommand(exercise as GdbCommandExercise, printCmd);
      expect(out).toMatch(/^\$1 = \d+$/);
    }
  });

  it("handles unknown format, escaped quotes, parens, and incomplete assignment safely", () => {
    const s = createGdbSession(src(["int main() {", "  char c = 'a';", "  return c;", "}"]), "");
    s.exec("break 5");
    s.exec("run");
    expect(s.exec("print/z c = 'b'")).toBe('unknown print format "/z"');
    expect(s.exec("print c = '\\''")).toBe("$1 = 39 '\\''");
    expect(s.exec("print = 1")).not.toMatch(/^\$2 =/);
    expect(s.exec("print c =")).not.toMatch(/^\$2 =/);
    expect(s.exec('print "a=b"')).not.toMatch(/^\$2 =/);
    expect(s.exec("print (c + 1) == 40")).not.toMatch(/^\$2 =/);
    expect(s.exec("print c")).toBe("$2 = 39 '\\''");
  });
});
