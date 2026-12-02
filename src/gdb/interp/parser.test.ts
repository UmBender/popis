import { describe, expect, it } from "vitest";
import { CompileError } from "./errors";
import { parseProgram } from "./parser";
import { INTERP_PROGRAMS } from "./programs/catalog";

// T27 AC-1: the C++ subset and source layout of ADR-T27-1 section 1.

/** Wraps body lines in main; the first body line is line 5. */
function inMain(body: readonly string[]): string {
  return (
    [
      "#include <iostream>",
      "using namespace std;",
      "",
      "int main() {",
      ...body,
      "  return 0;",
      "}",
    ].join("\n") + "\n"
  );
}

function source(lines: readonly string[]): string {
  return lines.join("\n") + "\n";
}

/** Line of the CompileError thrown by parseProgram, or null when it parses. */
function errorLine(src: string): number | null {
  try {
    parseProgram(src);
    return null;
  } catch (err) {
    if (err instanceof CompileError) return err.line;
    throw err;
  }
}

describe("parser accepts the subset (AC-1)", () => {
  it("parser accepts every catalog program", () => {
    for (const program of INTERP_PROGRAMS) {
      expect(errorLine(source(program.lines)), program.id).toBeNull();
    }
  });

  it("parser accepts every integer type name", () => {
    const src = inMain([
      "  bool a0 = true;",
      "  char a1 = 'x';",
      "  signed char a2 = 1;",
      "  unsigned char a3 = 2;",
      "  short a4 = 3;",
      "  unsigned short a5 = 4;",
      "  int a6 = 5;",
      "  unsigned int a7 = 6;",
      "  unsigned a8 = 7;",
      "  long a9 = 8;",
      "  unsigned long a10 = 9;",
      "  long long a11 = 10;",
      "  unsigned long long a12 = 11;",
    ]);
    expect(errorLine(src)).toBeNull();
  });

  it("parser accepts the documented constructs together", () => {
    const src = source([
      "#include <iostream>",
      "using namespace std;",
      "",
      "struct In {",
      "  int v[2];",
      "};",
      "",
      "struct Out {",
      "  In in;",
      "  Out *self;",
      "  char tag;",
      "};",
      "",
      "int g = 7;",
      "int table[3] = {1, 2, 3};",
      "",
      "void touch(int a[], Out o, char *s) {",
      "  a[0] = o.tag;",
      "  s[0] = '\\n';",
      "}",
      "",
      "int main() {",
      "  int lo = 0, hi = 5;",
      "  int grid[2][3];",
      "  int *p = &lo;",
      "  int **pp = &p;",
      "  Out o;",
      "  o.self = &o;",
      "  o.self->in.v[1] = -hi;",
      "  for (;;) {",
      "    break;",
      "  }",
      "  for (int i = 0; i < 2; i++) {",
      "    continue;",
      "  }",
      "  while (!(lo >= hi) && hi != 0 || false) {",
      "    lo += 2;",
      "  }",
      "  if (lo == 6) {",
      "    lo--;",
      "  } else if (lo > 6) {",
      "    --lo;",
      "  } else {",
      "    lo = **pp % 3;",
      "  }",
      "  char s[4];",
      "  touch(table, o, s);",
      "  cout << lo << ' ' << \"x\" << table[g - 5] << grid[0][0] * 0 << endl;",
      "  return nullptr == p;",
      "}",
    ]);
    expect(errorLine(src)).toBeNull();
  });
});

type Rejected = { readonly why: string; readonly src: string; readonly line: number };

const REJECTED: readonly Rejected[] = [
  { why: "a floating-point type", src: inMain(["  double d = 1;"]), line: 5 },
  { why: "a floating-point literal", src: inMain(["  int a = 1.5;"]), line: 5 },
  { why: "std::string", src: inMain(["  string s;"]), line: 5 },
  { why: "two statements on one line", src: inMain(["  int a = 1; int b = 2;"]), line: 5 },
  { why: "an unbraced if body", src: inMain(["  int a = 1;", "  if (a > 0) a++;"]), line: 6 },
  {
    why: "an opening brace on its own line",
    src: inMain(["  int a = 0;", "  while (a < 3)", "  {", "    a++;", "  }"]),
    line: 6,
  },
  { why: "a statement split across lines", src: inMain(["  int a =", "    5;"]), line: 5 },
  {
    why: "do-while",
    src: inMain(["  int a = 0;", "  do {", "    a++;", "  } while (a < 3);"]),
    line: 6,
  },
  { why: "switch", src: inMain(["  int a = 0;", "  switch (a) {", "  }"]), line: 6 },
  {
    why: "the conditional operator",
    src: inMain(["  int a = 1;", "  int b = a > 0 ? 1 : 2;"]),
    line: 6,
  },
  { why: "a bitwise operator", src: inMain(["  int a = 6;", "  int b = a & 3;"]), line: 6 },
  { why: "a shift outside cout", src: inMain(["  int a = 1;", "  int b = a << 2;"]), line: 6 },
  { why: "an undeclared variable", src: inMain(["  x = 3;"]), line: 5 },
  { why: "an undefined function", src: inMain(["  int a = f(2);"]), line: 5 },
  { why: "an integer literal suffix", src: inMain(["  long long a = 10LL;"]), line: 5 },
  { why: "a variable-length array", src: inMain(["  int n = 3;", "  int a[n];"]), line: 6 },
  {
    why: "cout of an int pointer",
    src: inMain(["  int a = 1;", "  int *p = &a;", "  cout << p << endl;"]),
    line: 7,
  },
  { why: "cin into a bool", src: inMain(["  bool b;", "  cin >> b;"]), line: 6 },
  { why: "a cast", src: inMain(["  int a = (int)3;"]), line: 5 },
  { why: "sizeof", src: inMain(["  int a = sizeof(int);"]), line: 5 },
  { why: "const", src: inMain(["  const int a = 1;"]), line: 5 },
  {
    why: "another header",
    src: source([
      "#include <vector>",
      "using namespace std;",
      "",
      "int main() {",
      "  return 0;",
      "}",
    ]),
    line: 1,
  },
  {
    why: "a class",
    src: source([
      "#include <iostream>",
      "using namespace std;",
      "",
      "class A {",
      "};",
      "",
      "int main() {",
      "  return 0;",
      "}",
    ]),
    line: 4,
  },
  {
    why: "a reference parameter",
    src: source([
      "#include <iostream>",
      "using namespace std;",
      "",
      "void f(int &x) {",
      "  x = 1;",
      "}",
      "",
      "int main() {",
      "  return 0;",
      "}",
    ]),
    line: 4,
  },
  {
    why: "a program without main",
    src: source([
      "#include <iostream>",
      "using namespace std;",
      "",
      "int f() {",
      "  return 1;",
      "}",
    ]),
    line: 1,
  },
];

describe("parser rejects what is outside the subset (AC-1)", () => {
  for (const c of REJECTED) {
    it(`parser rejects ${c.why} at line ${String(c.line)}`, () => {
      expect(errorLine(c.src)).toBe(c.line);
    });
  }

  it("compile error is an Error named CompileError with the line in it", () => {
    let caught: unknown = null;
    try {
      parseProgram(inMain(["  double d = 1;"]));
    } catch (err) {
      caught = err;
    }
    expect(caught).toBeInstanceOf(Error);
    expect(caught).toBeInstanceOf(CompileError);
    expect((caught as CompileError).name).toBe("CompileError");
    expect((caught as CompileError).line).toBe(5);
    expect((caught as CompileError).message.length).toBeGreaterThan(0);
  });
});
