import { describe, expect, it } from "vitest";
import { CompileError } from "./errors";
import { parseProgram } from "./parser";
import type { InterpProgram } from "./programs/catalog";
import { startSession, type InterpSession, type SessionOptions, type StopEvent } from "./run";
import { runToEnd, traceScript } from "./trace";

// T27: rules of ADR-T27-1 sections 1, 2, 4 and 5 that no catalog program
// exercises. The line table itself is covered by the recorded gdb runs.

const HEAD = ["#include <iostream>", "using namespace std;", ""];

function source(lines: readonly string[]): string {
  return [...HEAD, ...lines].join("\n") + "\n";
}

function inMain(body: readonly string[]): readonly string[] {
  return ["int main() {", ...body, "  return 0;", "}"];
}

function program(lines: readonly string[], input = ""): InterpProgram {
  return { id: "adhoc", title: "", lines: [...HEAD, ...lines], input, scripts: [] };
}

/** What a `main` with this body prints; it must exit normally. */
function output(body: readonly string[], input = "", top: readonly string[] = []): string {
  const result = runToEnd(program([...top, ...inMain(body)], input));
  expect(result.end).toEqual({ kind: "exited", code: 0 });
  return result.output;
}

/** The signal that kills a `main` with this body. */
function signalOf(body: readonly string[], input = ""): string | null {
  const { end } = runToEnd(program(inMain(body), input));
  return end.kind === "signaled" ? end.signal : null;
}

function start(lines: readonly string[], input = "", options?: SessionOptions): InterpSession {
  return startSession(source(lines), input, options);
}

function event(session: InterpSession, command: "step" | "next" | "finish"): StopEvent {
  const result = session[command]();
  if (!result.ok) throw new Error(result.error);
  return result.event;
}

function compileError(lines: readonly string[]): string {
  try {
    parseProgram(source(lines));
  } catch (err) {
    if (err instanceof CompileError) return err.message;
    throw err;
  }
  return "";
}

describe("integer and pointer semantics", () => {
  it("mixed signedness follows the usual arithmetic conversions", () => {
    const printed = output([
      "  int i = -1;",
      "  unsigned u = 1;",
      "  long l = -1;",
      "  long long ll = -1;",
      "  unsigned long ul = 1;",
      "  char c = 'a';",
      '  cout << (i < u) << (l < u) << (ll < ul) << (ul > i) << " " << +c << " " << -c << endl;',
    ]);
    expect(printed).toBe("0100 97 -97\n");
  });

  it("a literal too large for int has type long while int arithmetic wraps", () => {
    const printed = output(['  cout << 3000000000 * 2 << " " << 2147483647 + 1;']);
    expect(printed).toBe("6000000000 -2147483648");
  });

  it("compound operators work on integers and pointers", () => {
    const printed = output([
      "  int a[5] = {1, 2, 3, 4, 5};",
      "  int x = 17;",
      "  x %= 5;",
      "  x *= 10;",
      "  x /= 3;",
      "  x -= 1;",
      "  int *p = a;",
      "  p += 3;",
      "  p -= 1;",
      '  cout << x << " " << *p;',
      "  p++;",
      '  cout << " " << *p--;',
      '  cout << " " << *--p << " " << *++p;',
      '  cout << " " << *(1 + p) << " " << *(p - 1) << " " << a - p;',
    ]);
    expect(printed).toBe("5 3 4 2 3 4 2 -2");
  });

  it("assignment and prefix increment are lvalues", () => {
    const printed = output([
      "  int a = 1;",
      "  int b = 2;",
      "  (a = b) = 7;",
      "  ++b = 9;",
      '  cout << a << " " << b << " " << (a != b) << (a >= b) << (a <= b);',
    ]);
    expect(printed).toBe("7 9 101");
  });

  it("logical operators skip the right side when the left one decides", () => {
    const printed = output([
      "  int n = 0;",
      "  bool a = false && n++ > 0;",
      "  bool b = true || n++ > 0;",
      "  bool c = true && n++ > 0;",
      "  bool d = false || ++n > 0;",
      "  int *p = nullptr;",
      "  bool e = p;",
      '  cout << a << b << c << d << e << !p << (nullptr != p) << " " << n;',
    ]);
    expect(printed).toBe("0101010 2");
  });

  it("division by zero in a compound assignment raises SIGFPE", () => {
    expect(signalOf(["  int a = 1;", "  a %= 0;"])).toBe("SIGFPE");
  });

  it("access through a null struct pointer raises SIGSEGV", () => {
    const lines = ["struct N {", "  int a;", "  int b;", "};", "", "int main() {"];
    const body = ["  N *p = nullptr;", "  p->b = 1;", "  return 0;", "}"];
    expect(runToEnd(program([...lines, ...body])).end).toEqual({
      kind: "signaled",
      signal: "SIGSEGV",
    });
  });

  it("a word that runs past the end of memory raises SIGSEGV", () => {
    expect(signalOf(["  char s[2];", "  cin >> s;"], `${"x".repeat(100)}\n`)).toBe("SIGSEGV");
  });

  it("structs are copied by value and brace lists clear what they leave out", () => {
    const top = [
      "struct P {",
      "  int v[2];",
      "  char tag;",
      "};",
      "",
      "struct Q {",
      "  P p;",
      "  int n;",
      "};",
      "",
      "Q origin = {{{-1, +2}, 'g'}, 3};",
      "int scalar = {4};",
      "int *none = nullptr;",
      "",
      "void change(Q q) {",
      "  q.n = 100;",
      "}",
      "",
    ];
    const printed = output(
      [
        "  Q a = origin;",
        "  Q b;",
        "  b = a;",
        "  b.n = 8;",
        "  change(b);",
        "  Q c = {b.p};",
        "  int w[3] = {};",
        "  for (int i = 0; i < 2; i++) {",
        "    int z[3] = {i};",
        '    cout << z[0] << z[1] << z[2] << " ";',
        "    z[2] = 5;",
        "  }",
        '  cout << a.p.v[0] << a.p.v[1] << a.p.tag << a.n << " " << b.n << c.n << c.p.tag;',
        '  cout << " " << w[2] << scalar << (none == nullptr);',
      ],
      "",
      top,
    );
    expect(printed).toBe("000 100 -12g3 80g 041");
  });

  it("cout writes char pointers and two dimensional char rows as text", () => {
    const printed = output(
      [
        "  char g[2][6];",
        "  cin >> g[0] >> g[1];",
        "  char *p = g[1];",
        "  unsigned char u = 'u';",
        "  signed char s = 's';",
        "  cout << g[0] << p + 1 << u << s;",
      ],
      "abc hello\n",
    );
    expect(printed).toBe("abcellous");
  });
});

describe("input failures", () => {
  const read = (type: string, input: string): string =>
    output(
      [`  ${type} a = 7;`, `  ${type} b = 7;`, "  cin >> a >> b;", "  cout << a << ' ' << b;"],
      input,
    );

  it("cin stores zero for text that is not a number and then stops reading", () => {
    expect(read("int", "x 5\n")).toBe("0 7");
    expect(read("int", "+4 -\n")).toBe("4 0");
  });

  it("cin stores the limit of the type for a value out of range", () => {
    expect(read("int", "99999999999 1\n")).toBe("2147483647 7");
    expect(read("short", "-99999 1\n")).toBe("-32768 7");
    expect(read("unsigned", "-1 99999999999\n")).toBe("4294967295 4294967295");
  });

  it("cin leaves chars and words alone at the end of the input", () => {
    const body = ["  signed char c = 'c';", "  char w[4];", "  w[0] = 'w';", "  char d = 'd';"];
    expect(output([...body, "  cin >> c >> w >> d;", "  cout << c << w << d;"], " \n")).toBe("cwd");
    expect(output([...body, "  cin >> c >> w >> d;", "  cout << c << w << d;"], "z\n")).toBe("zwd");
  });
});

describe("what the debugger shows", () => {
  const SHOW = [
    "int *show(int *p, char *s, char *none, char *wild, unsigned char u, bool b) {",
    "  return p;",
    "}",
    "",
    "void nothing() {",
    "}",
    "",
    "char first(char s[]) {",
    "  return s[0];",
    "}",
    "",
    "int main() {",
    "  int x = 1;",
    "  char s[4];",
    "  cin >> s;",
    "  char *wild = s + 100000000;",
    "  show(&x, s, nullptr, wild, 200, true);",
    "  nothing();",
    "  char c = first(s);",
    "  return c;",
    "}",
  ];

  function stopAt(line: number): InterpSession {
    const session = start(SHOW, 'a"\n');
    for (let i = 0; i < 10; i++) {
      if (session.current.kind === "stop" && session.current.frame.line === line) break;
      session.next();
    }
    return session;
  }

  it("frame arguments are formatted the way bt shows them", () => {
    const session = stopAt(20);
    event(session, "step");
    expect(session.frames()[0]?.args.map((a) => a.value)).toEqual([
      "ADDR",
      'ADDR "a\\""',
      "0x0",
      "ADDR <error: Cannot access memory at address ADDR>",
      "200 '\\310'",
      "true",
    ]);
  });

  it("finish shows a returned pointer with its type and no value for void", () => {
    const session = stopAt(20);
    event(session, "step");
    expect(event(session, "finish")).toMatchObject({
      frame: { line: 21 },
      value: "(int *) ADDR",
    });
    event(session, "step");
    const stop = event(session, "finish");
    expect(stop).toMatchObject({ kind: "stop", frame: { line: 22 } });
    expect(stop).not.toHaveProperty("value");
  });

  it("finish shows a returned char as number and character", () => {
    const session = stopAt(22);
    event(session, "step");
    expect(event(session, "finish")).toMatchObject({ frame: { line: 22 }, value: "97 'a'" });
    expect(event(session, "next")).toMatchObject({ frame: { line: 23 } });
  });

  it("finish stops on a signal raised inside the function", () => {
    const session = start([
      "int bad(int d) {",
      "  int q = 1 / d;",
      "  return q;",
      "}",
      "",
      "int main() {",
      "  int r = bad(0);",
      "  return r;",
      "}",
    ]);
    event(session, "step");
    expect(event(session, "finish")).toMatchObject({ signal: "SIGFPE", depth: 2 });
    expect(session.memory().vars.has("d")).toBe(true);
  });

  const SPIN = [
    "void spin() {",
    "  while (true) {",
    "  }",
    "}",
    "",
    "int main() {",
    "  spin();",
    "  return 0;",
    "}",
  ];

  it("finish out of an endless loop ends at the step limit", () => {
    const session = start(SPIN, "", { stepLimit: 50 });
    event(session, "step");
    expect(event(session, "finish")).toEqual({
      kind: "end",
      exit: { kind: "step-limit", limit: 50 },
    });
    expect(session.frames()).toEqual([]);
  });

  it("a main frame larger than the stack faults before the first line", () => {
    const session = start(inMain(["  int big[100];"]), "", { stackSize: 64 });
    expect(session.current).toMatchObject({ signal: "SIGSEGV", depth: 1, frame: { line: 4 } });
    expect(event(session, "next")).toEqual({
      kind: "end",
      exit: { kind: "signaled", signal: "SIGSEGV" },
    });
  });

  it("trace helpers throw on a command error and on the step limit", () => {
    const endless = program(inMain(["  while (true) {", "  }"]));
    expect(() => runToEnd(endless)).toThrow("no end after 100000 steps");
    const finishInMain = { id: "bad", commands: ["finish" as const], thenRepeat: "next" as const };
    expect(() => traceScript(endless, finishInMain)).toThrow('"finish" not meaningful');
  });
});

type Case = readonly [why: string, lines: readonly string[], message: string];

const body = (...lines: string[]): readonly string[] => inMain(lines);

const REJECTED: readonly Case[] = [
  ["a line comment", body("  // no"), "comments"],
  ["a block comment", body("  /* no */"), "comments"],
  ["an unknown escape", body("  char c = '\\x';"), "unsupported escape"],
  ["an unknown character", body("  int a = 1 @ 2;"), "unsupported character"],
  ["an unknown type spelling", body("  unsigned bool b;"), "unknown type"],
  ["a repeated struct", ["struct A {", "};", "struct A {", "};"], "already declared"],
  ["a struct inside itself", ["struct A {", "  A a[2];", "};"], "cannot contain itself"],
  ["a repeated field", ["struct A {", "  int a, a;", "};"], "declared twice"],
  ["a void field", ["struct A {", "  void a;", "};"], "return type"],
  ["a void global", ["void a;"], "return type"],
  ["a void local", body("  void a;"), "return type"],
  ["a void parameter", ["void f(void a) {", "}"], "return type"],
  ["a void pointer", ["void *f() {", "}"], "void pointers"],
  ["a struct return type", ["struct A {", "};", "A f() {", "}"], "returning a struct"],
  ["a repeated function", ["void f() {", "}", "void f() {", "}"], "already declared"],
  ["a global named like a function", ["void f() {", "}", "int f;"], "already declared"],
  ["main with parameters", ["int main(int a) {", "}"], "int main()"],
  ["void main", ["void main() {", "}"], "int main()"],
  ["a repeated local", body("  int a;", "  int a;"), "already declared"],
  ["a huge array", body("  int a[100000000];"), "too large"],
  ["huge globals", ["char a[16000000];", "char b[16000000];"], "globals are too large"],
  ["huge locals", body("  char a[16000000];", "  char b[16000000];"), "local variables"],
  ["a zero length array", body("  int a[0];"), "positive integer"],
  ["a third dimension", body("  int a[1][1][1];"), "two dimensions"],
  ["a keyword as a name", body("  int for = 1;"), "not a name"],
  ["a global read from a global", ["int a = 1;", "int b = a;"], "constant"],
  ["a negated global in a global", ["int a = 1;", "int b = -a;"], "constant"],
  ["a call in a global", ["int f() {", "  return 1;", "}", "int a = f();"], "constant"],
  ["too many initializers", body("  int a[1] = {1, 2};"), "too many"],
  ["two values for a scalar", body("  int a = {1, 2};"), "too many"],
  ["a missing comma in a list", body("  int a[2] = {1 2};"), 'expected "}"'],
  ["an array without braces", body("  int a[2] = 1;"), "incompatible"],
  ["a missing closing brace", ["int main() {", "  return 0;"], "end of file"],
  ["a line that ends early", body("  int a = (1"), 'expected ")"'],
  ["a line without a value", body("  int a ="), "end of line"],
  ["break outside a loop", body("  break;"), "outside a loop"],
  ["a bare block", body("  {", "  }"), 'unexpected "{"'],
  ["else without if", body("  else {", "  }"), "not declared"],
  ["a value from a void function", ["void f() {", "  return 1;", "}"], "returns no value"],
  ["a missing return value", body("  return;"), "needs a value"],
  ["cin into an int array", body("  int a[2];", "  cin >> a;"), "cin reads"],
  ["cin into a value", body("  cin >> 1;"), "cin reads"],
  ["cout of nullptr", body("  cout << nullptr;"), "cout writes"],
  ["cout of a struct", ["struct A {", "};", ...body("  A a;", "  cout << a;")], "cout writes"],
  ["a void value", ["void f() {", "}", ...body("  int a = f();")], "void value"],
  ["a struct condition", ["struct A {", "};", ...body("  A a;", "  if (a) {", "  }")], "condition"],
  ["a pointer stored in an int", body("  int a;", "  a = &a;"), "incompatible"],
  ["an int stored in a pointer", body("  int *p = 1;"), "incompatible"],
  [
    "a struct of another type",
    ["struct A {", "};", "struct B {", "};", ...body("  A a;", "  B b = a;")],
    "incompatible",
  ],
  ["assignment to a value", body("  1 = 2;"), "assigned to"],
  ["assignment to an array", body("  int a[2];", "  a = nullptr;"), "assigned to"],
  ["a pointer scaled", body("  int *p = nullptr;", "  p *= 2;"), "invalid operands"],
  ["a sum of pointers", body("  int *p = nullptr;", "  p = p + p;"), "invalid operands"],
  [
    "a pointer compared with an int",
    body("  int *p = nullptr;", "  p = p;", "  p == 1;"),
    "invalid",
  ],
  ["the address of a value", body("  int *p = &1;"), "address"],
  ["dereferencing an int", body("  int a = *1;"), "dereference"],
  ["dereferencing nullptr", body("  int a = *nullptr;"), "dereference"],
  ["incrementing a bool", body("  bool b = true;", "  b++;"), "invalid operand"],
  ["indexing an int", body("  int a = 1;", "  a[0] = 1;"), "elements"],
  ["a field of an int", body("  int a = 1;", "  a.x = 1;"), "only structs"],
  ["an unknown field", ["struct A {", "};", ...body("  A a;", "  a.x = 1;")], "no field"],
  ["a literal beyond long", body("  long a = 99999999999999999999;"), "too large"],
  ["an octal literal", body("  int a = 010;"), "unsupported number"],
  ["a char outside ASCII", body("  char c = 'é';"), "ASCII"],
  ["a string outside cout", body('  int a = "x";'), "only supported in cout"],
  ["a stray token", body("  int a = );"), "unexpected"],
  ["an extra argument", ["void f() {", "}", ...body("  f(1);")], "too many arguments"],
  ["a missing argument", ["void f(int a) {", "}", ...body("  f();")], "too few arguments"],
];

describe("compile errors", () => {
  it.each(REJECTED)("parser rejects %s", (_why, lines, message) => {
    expect(compileError(lines)).toContain(message);
  });

  it("parser rejects a program without the using directive at line 1", () => {
    expect(() => parseProgram("#include <iostream>\n\nint main() {\n}\n")).toThrow("line 1:");
    expect(() => parseProgram("#include <iostream>\n")).toThrow("line 1:");
  });
});
