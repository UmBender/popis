import { describe, expect, it } from "vitest";
import {
  charKinds,
  charKindsByLine,
  toHighlightLang,
  tokenize,
  tokenizeLines,
  type Token,
  type TokenKind,
} from "./tokenize";

// T70 AC-1..AC-5: the lexical rules of the syntax highlight (ADR-T70-1).

const t = (kind: TokenKind, text: string): Token => ({ kind, text });
const P = (text: string) => t("plain", text);
const K = (text: string) => t("keyword", text);
const T = (text: string) => t("type", text);
const F = (text: string) => t("function", text);
const S = (text: string) => t("string", text);
const N = (text: string) => t("number", text);
const C = (text: string) => t("comment", text);
const D = (text: string) => t("preprocessor", text);

const words = (list: string) => list.split(/\s+/).filter((w) => w !== "");

const CPP_KEYWORDS = words(`alignas alignof break case catch class const constexpr
  const_cast continue decltype default delete do dynamic_cast else enum explicit extern
  false for friend goto if inline mutable namespace new noexcept nullptr operator private
  protected public register reinterpret_cast return sizeof static static_assert static_cast
  struct switch template this throw true try typedef typename union using virtual volatile
  while`);
const CPP_TYPES = words(`auto bool char char16_t char32_t double float int int8_t int16_t
  int32_t int64_t long short signed size_t uint8_t uint16_t uint32_t uint64_t unsigned void
  wchar_t __int128 string vector array deque list map set multimap multiset unordered_map
  unordered_set queue priority_queue stack pair tuple bitset ll ull ld vi pii`);
const PYTHON_KEYWORDS = words(`False None True and as assert async await break class
  continue def del elif else except finally for from global if import in is lambda nonlocal
  not or pass raise return try while with yield`);
const PYTHON_TYPES = words(
  "bool bytearray bytes complex dict float frozenset int list object set str tuple",
);
const BASH_KEYWORDS = words(`if then else elif fi case esac for select while until do done
  in function time break continue return exit local export readonly declare unset shift`);

describe("tokenize cpp", () => {
  it("tokenize cpp marks types, function calls and punctuation", () => {
    expect(tokenize("cpp", "int main() {")).toEqual([T("int"), P(" "), F("main"), P("() {")]);
    expect(tokenize("cpp", "vector<int> v;")).toEqual([T("vector"), P("<"), T("int"), P("> v;")]);
  });

  it("tokenize cpp gives keywords priority over function calls", () => {
    expect(tokenize("cpp", "if (x) return sizeof(int);")).toEqual([
      K("if"),
      P(" (x) "),
      K("return"),
      P(" "),
      K("sizeof"),
      P("("),
      T("int"),
      P(");"),
    ]);
    expect(tokenize("cpp", "int(x)")).toEqual([T("int"), P("(x)")]);
  });

  it("tokenize cpp marks a call with spaces before the parenthesis as a function", () => {
    expect(tokenize("cpp", "max (a, b)")).toEqual([F("max"), P(" (a, b)")]);
    expect(tokenize("cpp", "f\t(x)")).toEqual([F("f"), P("\t(x)")]);
    expect(tokenize("cpp", "f\n(x)")).toEqual([P("f\n(x)")]);
  });

  it("tokenize cpp marks a directive as preprocessor only at the line start", () => {
    expect(tokenize("cpp", "#include <bits/stdc++.h>")).toEqual([D("#include <bits/stdc++.h>")]);
    expect(tokenize("cpp", "  #define rep(i,a,b) for(int i=a;i<b;++i)")).toEqual([
      P("  "),
      D("#define rep(i,a,b) for(int i=a;i<b;++i)"),
    ]);
    expect(tokenize("cpp", "int x;\n#define N 5 // max")).toEqual([
      T("int"),
      P(" x;\n"),
      D("#define N 5 // max"),
    ]);
    expect(tokenize("cpp", "a # b")).toEqual([P("a # b")]);
    expect(tokenize("cpp", "/* x */ #define X")).toEqual([C("/* x */"), P(" #define X")]);
  });

  it("tokenize cpp marks line and block comments, unterminated ones to the end", () => {
    expect(tokenize("cpp", "x = 1; // note")).toEqual([P("x = "), N("1"), P("; "), C("// note")]);
    expect(tokenize("cpp", "// a\nint b;")).toEqual([C("// a"), P("\n"), T("int"), P(" b;")]);
    expect(tokenize("cpp", "a /* b\nc */ d")).toEqual([P("a "), C("/* b\nc */"), P(" d")]);
    expect(tokenize("cpp", "/* open\nint")).toEqual([C("/* open\nint")]);
  });

  it("tokenize cpp marks strings and chars with escapes, cut at the end of the line", () => {
    expect(tokenize("cpp", 's = "a\\"b";')).toEqual([P("s = "), S('"a\\"b"'), P(";")]);
    expect(tokenize("cpp", "c = '\\n';")).toEqual([P("c = "), S("'\\n'"), P(";")]);
    expect(tokenize("cpp", '"// no" + x')).toEqual([S('"// no"'), P(" + x")]);
    expect(tokenize("cpp", '"abc\nint x;')).toEqual([S('"abc'), P("\n"), T("int"), P(" x;")]);
    expect(tokenize("cpp", '"a\\\nint')).toEqual([S('"a\\'), P("\n"), T("int")]);
  });

  it("tokenize cpp marks decimal, float, hex and separated numbers with suffixes", () => {
    expect(tokenize("cpp", "1e9 + 0x1F + 2LL + 3.5 + 1'000'000 + 0b101 + 1.5e-6f")).toEqual([
      N("1e9"),
      P(" + "),
      N("0x1F"),
      P(" + "),
      N("2LL"),
      P(" + "),
      N("3.5"),
      P(" + "),
      N("1'000'000"),
      P(" + "),
      N("0b101"),
      P(" + "),
      N("1.5e-6f"),
    ]);
    expect(tokenize("cpp", "v[1].x")).toEqual([P("v["), N("1"), P("].x")]);
  });

  it("tokenize cpp keeps digits inside identifiers plain", () => {
    expect(tokenize("cpp", "x1 = y2;")).toEqual([P("x1 = y2;")]);
    expect(tokenize("cpp", "a1b2")).toEqual([P("a1b2")]);
  });

  it("tokenize cpp leaves library names plain", () => {
    expect(tokenize("cpp", "std::cout << endl;")).toEqual([P("std::cout << endl;")]);
    expect(tokenize("cpp", "cin >> n;")).toEqual([P("cin >> n;")]);
  });

  it("tokenize cpp marks every listed keyword and type", () => {
    for (const w of CPP_KEYWORDS) expect(tokenize("cpp", w), w).toEqual([K(w)]);
    for (const w of CPP_TYPES) expect(tokenize("cpp", w), w).toEqual([T(w)]);
  });
});

describe("tokenize python", () => {
  it("tokenize python marks def, function names and builtin types", () => {
    expect(tokenize("python", "def solve(n):")).toEqual([K("def"), P(" "), F("solve"), P("(n):")]);
    expect(tokenize("python", "x = int(input())")).toEqual([
      P("x = "),
      T("int"),
      P("("),
      F("input"),
      P("())"),
    ]);
    expect(tokenize("python", "class A(object):")).toEqual([
      K("class"),
      P(" "),
      F("A"),
      P("("),
      T("object"),
      P("):"),
    ]);
    expect(tokenize("python", "print(len(a))")).toEqual([F("print"), P("("), F("len"), P("(a))")]);
  });

  it("tokenize python marks hash comments to the end of the line", () => {
    expect(tokenize("python", "x = 1  # read")).toEqual([P("x = "), N("1"), P("  "), C("# read")]);
    expect(tokenize("python", "# a\nb")).toEqual([C("# a"), P("\nb")]);
    expect(tokenize("python", '"a # b"')).toEqual([S('"a # b"')]);
  });

  it("tokenize python marks prefixed strings only when the prefix is a whole word", () => {
    expect(tokenize("python", `f"{x}" + rb'\\d' + b"x"`)).toEqual([
      S('f"{x}"'),
      P(" + "),
      S("rb'\\d'"),
      P(" + "),
      S('b"x"'),
    ]);
    expect(tokenize("python", "F'a'")).toEqual([S("F'a'")]);
    expect(tokenize("python", "fr = 1")).toEqual([P("fr = "), N("1")]);
    expect(tokenize("python", 'abc"x"')).toEqual([P("abc"), S('"x"')]);
  });

  it("tokenize python marks triple-quoted strings across lines, unterminated ones to the end", () => {
    expect(tokenize("python", '"""doc\nmore"""\nx = 1')).toEqual([
      S('"""doc\nmore"""'),
      P("\nx = "),
      N("1"),
    ]);
    expect(tokenize("python", '"""a "b" c"""')).toEqual([S('"""a "b" c"""')]);
    expect(tokenize("python", "'''open\nstill")).toEqual([S("'''open\nstill")]);
  });

  it("tokenize python cuts an unterminated single-quoted string at the end of the line", () => {
    expect(tokenize("python", '"abc\nx = 1')).toEqual([S('"abc'), P("\nx = "), N("1")]);
    expect(tokenize("python", "s = 'it\\'s'")).toEqual([P("s = "), S("'it\\'s'")]);
  });

  it("tokenize python marks numbers with underscores, hex, exponents and j", () => {
    expect(tokenize("python", "1_000 + 0xff + 1.5e-3 + 2j + 0o17 + 0b1")).toEqual([
      N("1_000"),
      P(" + "),
      N("0xff"),
      P(" + "),
      N("1.5e-3"),
      P(" + "),
      N("2j"),
      P(" + "),
      N("0o17"),
      P(" + "),
      N("0b1"),
    ]);
    expect(tokenize("python", "2LL")).toEqual([N("2"), P("LL")]);
  });

  it("tokenize python marks every listed keyword and type", () => {
    for (const w of PYTHON_KEYWORDS) expect(tokenize("python", w), w).toEqual([K(w)]);
    for (const w of PYTHON_TYPES) expect(tokenize("python", w), w).toEqual([T(w)]);
    expect(tokenize("python", "x = 1 if y else 2")).toEqual([
      P("x = "),
      N("1"),
      P(" "),
      K("if"),
      P(" y "),
      K("else"),
      P(" "),
      N("2"),
    ]);
  });
});

describe("tokenize bash", () => {
  it("tokenize bash marks a hash as comment only at a word start", () => {
    expect(tokenize("bash", "#!/bin/bash")).toEqual([C("#!/bin/bash")]);
    expect(tokenize("bash", "echo $# # count")).toEqual([P("echo $# "), C("# count")]);
    expect(tokenize("bash", "a\n# c")).toEqual([P("a\n"), C("# c")]);
    expect(tokenize("bash", "a\t# c")).toEqual([P("a\t"), C("# c")]);
    expect(tokenize("bash", "x#y")).toEqual([P("x#y")]);
  });

  it("tokenize bash marks loop keywords, numbers and double-quoted strings", () => {
    expect(tokenize("bash", 'for i in 1 2 3; do echo "$i"; done')).toEqual([
      K("for"),
      P(" i "),
      K("in"),
      P(" "),
      N("1"),
      P(" "),
      N("2"),
      P(" "),
      N("3"),
      P("; "),
      K("do"),
      P(" echo "),
      S('"$i"'),
      P("; "),
      K("done"),
    ]);
    expect(tokenize("bash", "if [ -f a ]; then exit 1; fi")).toEqual([
      K("if"),
      P(" [ -f a ]; "),
      K("then"),
      P(" "),
      K("exit"),
      P(" "),
      N("1"),
      P("; "),
      K("fi"),
    ]);
  });

  it("tokenize bash marks a function definition", () => {
    expect(tokenize("bash", "solve() {")).toEqual([F("solve"), P("() {")]);
    expect(tokenize("bash", "function solve {")).toEqual([K("function"), P(" solve {")]);
  });

  it("tokenize bash reads single-quoted strings without escapes", () => {
    expect(tokenize("bash", "x='a b'")).toEqual([P("x="), S("'a b'")]);
    expect(tokenize("bash", "'a\\'b")).toEqual([S("'a\\'"), P("b")]);
    expect(tokenize("bash", '"a\\"b"')).toEqual([S('"a\\"b"')]);
  });

  it("tokenize bash keeps words with digits and options plain", () => {
    expect(tokenize("bash", "g++ -O2 sol.cpp 2>&1")).toEqual([
      P("g++ -O2 sol.cpp "),
      N("2"),
      P(">&"),
      N("1"),
    ]);
    expect(tokenize("bash", "file1.txt")).toEqual([P("file1.txt")]);
    expect(tokenize("bash", "$1")).toEqual([P("$"), N("1")]);
  });

  it("tokenize bash cuts an unterminated string at the end of the line", () => {
    expect(tokenize("bash", 'echo "abc\nfi')).toEqual([P("echo "), S('"abc'), P("\n"), K("fi")]);
    expect(tokenize("bash", "'x\ny'")).toEqual([S("'x"), P("\ny"), S("'")]);
  });

  it("tokenize bash marks every listed keyword", () => {
    for (const w of BASH_KEYWORDS) expect(tokenize("bash", w), w).toEqual([K(w)]);
    expect(tokenize("bash", "int")).toEqual([P("int")]);
  });
});

describe("tokenize languages", () => {
  it("toHighlightLang maps known names and returns null for the others", () => {
    for (const name of ["cpp", "c++", "C++", "CPP"])
      expect(toHighlightLang(name), name).toBe("cpp");
    for (const name of ["py", "python", "Python"]) {
      expect(toHighlightLang(name), name).toBe("python");
    }
    for (const name of ["bash", "sh", "shell", "SH"])
      expect(toHighlightLang(name), name).toBe("bash");
    for (const name of ["java", "text", "", "c"]) expect(toHighlightLang(name), name).toBeNull();
  });

  it("tokenize without a language returns the text as one plain token", () => {
    expect(tokenize(null, "int x; // y")).toEqual([P("int x; // y")]);
  });

  it("tokenize of an empty text returns no tokens", () => {
    for (const lang of ["cpp", "python", "bash", null] as const) {
      expect(tokenize(lang, ""), String(lang)).toEqual([]);
    }
  });
});

describe("tokenizeLines", () => {
  it("tokenizeLines carries a block comment into the next line", () => {
    expect(tokenizeLines("cpp", ["int a; /* x", "y */ int b;", "c"])).toEqual([
      [T("int"), P(" a; "), C("/* x")],
      [C("y */"), P(" "), T("int"), P(" b;")],
      [P("c")],
    ]);
    expect(tokenizeLines("cpp", ["a", "b"])).toEqual([[P("a")], [P("b")]]);
  });

  it("tokenizeLines carries a python triple-quoted string into the next line", () => {
    expect(tokenizeLines("python", ['s = """a', 'b"""', "x"])).toEqual([
      [P("s = "), S('"""a')],
      [S('b"""')],
      [P("x")],
    ]);
  });

  it("tokenizeLines returns an empty list for an empty line", () => {
    expect(tokenizeLines("cpp", [])).toEqual([]);
    expect(tokenizeLines("cpp", [""])).toEqual([[]]);
    expect(tokenizeLines("cpp", ["", "int"])).toEqual([[], [T("int")]]);
  });

  it("charKinds gives one kind per UTF-16 unit", () => {
    expect(charKinds("cpp", "int x")).toEqual(["type", "type", "type", "plain", "plain"]);
    expect(charKinds("cpp", "")).toEqual([]);
    expect(charKinds(null, "ab")).toEqual(["plain", "plain"]);
    expect(charKinds("cpp", '"😀"')).toEqual(["string", "string", "string", "string"]);
  });

  it("charKindsByLine gives one kind list per line", () => {
    expect(charKindsByLine("cpp", ["// c", "x"])).toEqual([
      ["comment", "comment", "comment", "comment"],
      ["plain"],
    ]);
    expect(charKindsByLine("cpp", ["/* a", "b */"])).toEqual([
      ["comment", "comment", "comment", "comment"],
      ["comment", "comment", "comment", "comment"],
    ]);
    expect(charKindsByLine("cpp", [])).toEqual([]);
  });
});
