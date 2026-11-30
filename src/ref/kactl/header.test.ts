import { describe, expect, it } from "vitest";
import { cleanCode, parseHeader } from "./header";

// T63 AC-4: headers and code read with the rules of KACTL's own preprocessor.

const HULL_DIAMETER = `/**
 * Author: Oleksandr Bacherikov, chilli
 * Date: 2019-05-05
 * License: Boost Software License
 * Source: https://codeforces.com/blog/entry/48868
 * Description: Returns the two points with max distance on a convex hull (ccw,
 * no duplicate/collinear points).
 * Status: stress-tested, tested on kattis:roberthood
 * Time: O(n)
 */
#pragma once
#include "Point.h"

typedef Point<ll> P;
array<P, 2> hullDiameter(vector<P> S) {
\tint n = sz(S), j = n < 2 ? 0 : 1;
\treturn res.second;
}
`;

const SIMPLEX_HEAD = `/**
 * Author: Stanford
 * Source: Stanford Notebook
 * License: MIT
 * Description: Solves a general linear maximization problem: maximize $c^T x$ subject to $Ax \\le b$, $x \\ge 0$.
 * Returns -inf if there is no solution.
 * Usage:
 * vvd A = {{1,-1}, {-1,1}, {-1,-2}};
 * vd b = {1,1,-4}, c = {-1,-1}, x;
 * T val = LPSolver(A, b, c).solve(x);
 * Time: O(NM * \\#pivots)
 * Status: seems to work?
 */
#pragma once
`;

const CONVEX_HULL_HEAD = `/**
 * Author: Stjepan Glavina, chilli
 * License: Unlicense
 * Description:
\\\\\\begin{minipage}{75mm}
Returns a vector of the points of the convex hull.
\\end{minipage}
 * Time: O(n \\log n)
*/
#pragma once
`;

const FST = `/**
 * Author: Lucian Bicsi
 * License: GNU Free Documentation License 1.2
 * Description: Transform.
 */
#pragma once

void FST(vi& a, bool inv) {
\t\t\tint &u = a[j], &v = a[j + step]; tie(u, v) =
\t\t\t\tinv ? pii(v - u, u) : pii(v, u + v); // AND
\t\t\t\t// inv ? pii(v, u - v) : pii(u + v, u); // OR /// include-line
\t\t\t\t// pii(u + v, u - v);                   // XOR /// include-line
\t// if (inv) for (int& x : a) x /= sz(a); // XOR only /// include-line
}
`;

const PREPROCESSOR = `#!/usr/bin/env python3
# encoding: utf-8

# Source code preprocessor for KACTL build process.
# License: CC0

import sys
# Author: not a header line
`;

describe("parseHeader", () => {
  it("parseHeader reads every field of a C++ header", () => {
    expect(parseHeader(HULL_DIAMETER, "h")).toEqual({
      Author: "Oleksandr Bacherikov, chilli",
      Date: "2019-05-05",
      License: "Boost Software License",
      Source: "https://codeforces.com/blog/entry/48868",
      Description:
        "Returns the two points with max distance on a convex hull (ccw,\nno duplicate/collinear points).",
      Status: "stress-tested, tested on kattis:roberthood",
      Time: "O(n)",
    });
  });

  it("parseHeader keeps multi-line usage and lines with colons after a space", () => {
    const header = parseHeader(SIMPLEX_HEAD, "h");
    expect(header.Description).toBe(
      "Solves a general linear maximization problem: maximize $c^T x$ subject to $Ax \\le b$, $x \\ge 0$.\nReturns -inf if there is no solution.",
    );
    expect(header.Usage).toBe(
      "vvd A = {{1,-1}, {-1,1}, {-1,-2}};\nvd b = {1,1,-4}, c = {-1,-1}, x;\nT val = LPSolver(A, b, c).solve(x);",
    );
    expect(header.Time).toBe("O(NM * \\#pivots)");
    expect(header.Status).toBe("seems to work?");
    expect(header.License).toBe("MIT");
  });

  it("parseHeader adds lines without a star to the current field", () => {
    const header = parseHeader(CONVEX_HULL_HEAD, "h");
    expect(header.Description).toBe(
      "\\\\\\begin{minipage}{75mm}\nReturns a vector of the points of the convex hull.\n\\end{minipage}",
    );
    expect(header.Time).toBe("O(n \\log n)");
    expect(header.License).toBe("Unlicense");
  });

  it("parseHeader ignores lines before the first field and lower-case keys", () => {
    const content =
      "/**\n * Some intro: text\n * lower: no\n * Author: A\n * note: more\n */\nint x;";
    expect(parseHeader(content, "h")).toEqual({ Author: "A\nnote: more" });
  });

  it("parseHeader keeps the last value of a repeated field", () => {
    const content = "/**\n * License: CC0\n * License: Unknown\n */";
    expect(parseHeader(content, "cpp")).toEqual({ License: "Unknown" });
  });

  it("parseHeader reads Java headers like C++ ones", () => {
    const content = "/**\n * Author: Simon Lindholm\n * License: CC0\n */\nclass Euclid {}";
    expect(parseHeader(content, "java")).toEqual({ Author: "Simon Lindholm", License: "CC0" });
  });

  it("parseHeader returns no fields without a header block", () => {
    expect(parseHeader("#pragma once\nint x;\n", "h")).toEqual({});
    expect(parseHeader("/* License: CC0 */\nint x;\n", "h")).toEqual({});
  });

  it("parseHeader reads hash comments of Python and shell files", () => {
    expect(parseHeader(PREPROCESSOR, "py")).toEqual({ License: "CC0" });
    expect(parseHeader("# Hashes a file\n# Author: X\ncat $1\n", "sh")).toEqual({ Author: "X" });
  });

  it("parseHeader returns no fields for other extensions", () => {
    expect(parseHeader("/**\n * License: CC0\n */", "txt")).toEqual({});
  });
});

describe("cleanCode", () => {
  it("cleanCode drops the header, pragma and includes and lists the includes", () => {
    expect(cleanCode(HULL_DIAMETER, "h")).toEqual({
      code: "typedef Point<ll> P;\narray<P, 2> hullDiameter(vector<P> S) {\n\tint n = sz(S), j = n < 2 ? 0 : 1;\n\treturn res.second;\n}",
      includes: ["Point.h"],
    });
  });

  it("cleanCode uncomments include-line lines and cuts triple-slash comments", () => {
    const { code } = cleanCode(FST, "h");
    expect(code).toBe(
      [
        "void FST(vi& a, bool inv) {",
        "\t\t\tint &u = a[j], &v = a[j + step]; tie(u, v) =",
        "\t\t\t\tinv ? pii(v - u, u) : pii(v, u + v); // AND",
        "\t\t\t\tinv ? pii(v, u - v) : pii(u + v, u); // OR",
        "\t\t\t\tpii(u + v, u - v);                   // XOR",
        "\tif (inv) for (int& x : a) x /= sz(a); // XOR only",
        "}",
      ].join("\n"),
    );
  });

  it("cleanCode drops exclude-line lines and lines left empty by a triple-slash comment", () => {
    const content = [
      "int a; // keep",
      "assert(x); // exclude-line",
      "/// only a comment",
      "int b; /// trailing",
      "",
      "int c;",
    ].join("\n");
    expect(cleanCode(content, "h").code).toBe("int a; // keep\nint b;\n\nint c;");
  });

  it("cleanCode keeps includes marked keep-include and strips angle brackets", () => {
    const content = [
      "#include <bits/extc++.h> /// keep-include!",
      "#include <vector>",
      '  #include "Point.h"',
      "int x;",
    ].join("\n");
    expect(cleanCode(content, "h")).toEqual({
      code: "#include <bits/extc++.h>\nint x;",
      includes: ["vector", "Point.h"],
    });
  });

  it("cleanCode keeps includes marked with a keep-include doc comment, without the comment", () => {
    const content = [
      "#include <bits/extc++.h> /** keep-include */",
      "#include <vector>",
      "int x;",
    ].join("\n");
    expect(cleanCode(content, "h")).toEqual({
      code: "#include <bits/extc++.h>\nint x;",
      includes: ["vector"],
    });
  });

  it("cleanCode removes every doc comment block with the whitespace before it", () => {
    const content =
      "/**\n * Author: A\n */\nint a;\n\n/** inner\n doc */\nint b; /** tail */ int c;\n";
    expect(cleanCode(content, "cpp").code).toBe("int a;\nint b; int c;");
  });

  it("cleanCode keeps Python and shell files whole", () => {
    expect(cleanCode(PREPROCESSOR, "py")).toEqual({ code: PREPROCESSOR.trim(), includes: [] });
    expect(cleanCode("\n#!/bin/sh\ncat $1 /// x\n\n", "sh")).toEqual({
      code: "#!/bin/sh\ncat $1 /// x",
      includes: [],
    });
  });
});
