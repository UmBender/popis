import { describe, expect, it } from "vitest";
import { latexToText } from "./latex";

// T63 AC-5: KACTL descriptions keep their English text, with LaTeX turned into plain text.

const RULES: readonly (readonly [rule: string, input: string, expected: string])[] = [
  ["R0 newlines become spaces", "a\nb\r\nc", "a b c"],
  ["R1 a double backslash breaks the line", String.raw`one\\two`, "one\ntwo"],
  ["R1 runs before backslash-space", String.raw`one \\ two`, "one\ntwo"],
  ["R2 drops displaystyle", String.raw`x \displaystyle y`, "x y"],
  ["R2 drops minipage", String.raw`\begin{minipage}{75mm}Text\end{minipage}`, "Text"],
  ["R2 drops minipage without width", String.raw`\begin{minipage}Text\end{minipage}`, "Text"],
  [
    "R2 drops includegraphics",
    String.raw`\includegraphics[width=\textwidth]{content/geometry/ConvexHull} after`,
    "after",
  ],
  ["R2 drops includegraphics without options", String.raw`\includegraphics{x} y`, "y"],
  ["R2 drops vspace and hspace", String.raw`\vspace{-6mm}a\hspace{2mm}b`, "ab"],
  ["R2 drops nolimits", String.raw`$\sum\nolimits x$`, "Σ x"],
  ["R2 turns thin spaces into spaces", String.raw`a\,b\;c\ d`, "a b c d"],
  ["R2 drops negative space", String.raw`a\!b`, "ab"],
  ["R2 drops left and right", String.raw`$\left( x \right)$`, "( x )"],
  ["R2 keeps leftarrow and rightarrow", String.raw`$a \leftarrow b \rightarrow c$`, "a ← b → c"],
  ["R3 unwraps texttt", String.raw`$m = \texttt{inf}$`, "m = inf"],
  ["R3 unwraps emph and textbf", String.raw`\emph{x} and \textbf{y}`, "x and y"],
  ["R3 unwraps text and textit", String.raw`\text{a} \textit{b}`, "a b"],
  ["R3 unwraps math fonts", String.raw`$\mathrm{a}\mathbf{b}\mathit{c}$`, "abc"],
  ["R3 unwraps operatorname", String.raw`$\operatorname{lcm}(a,b)$`, "lcm(a,b)"],
  ["R4 short fraction", String.raw`$\frac{1}{2}$`, "1/2"],
  ["R4 long fraction", String.raw`$\frac{n+1}{2}$`, "(n+1)/2"],
  ["R4 long denominator", String.raw`$\frac{a}{bc}$`, "a/(bc)"],
  ["R4 short root", String.raw`$\sqrt{n}$`, "√n"],
  ["R4 long root", String.raw`$\sqrt{n m}$`, "√(n m)"],
  ["R4 binomial", String.raw`$\binom{n}{k}$`, "C(n, k)"],
  [
    "R5 comparisons",
    String.raw`$a \le b \leq c \ge d \geq e \ne f \neq g$`,
    "a ≤ b ≤ c ≥ d ≥ e ≠ f ≠ g",
  ],
  ["R5 operators", String.raw`$a \cdot b \times c \oplus d \pm e$`, "a · b × c ⊕ d ± e"],
  ["R5 big operators", String.raw`$\sum \prod$`, "Σ Π"],
  ["R5 dots", String.raw`$\dots \ldots \cdots$`, "… … …"],
  ["R5 whole names only", String.raw`$x \in S, \infty$`, "x ∈ S, ∞"],
  ["R5 arrows", String.raw`$a \to b \Rightarrow c$`, "a → b ⇒ c"],
  ["R5 relations", String.raw`$a \approx b \equiv c$`, "a ≈ b ≡ c"],
  ["R5 floors and ceilings", String.raw`$\lfloor x \rfloor \lceil y \rceil$`, "⌊ x ⌋ ⌈ y ⌉"],
  [
    "R5 lower-case greek",
    String.raw`$\alpha \beta \gamma \delta \epsilon \varepsilon \lambda \mu \pi \phi \varphi \sigma \theta \omega$`,
    "α β γ δ ε ε λ μ π φ φ σ θ ω",
  ],
  ["R5 upper-case greek", String.raw`$\Delta \Theta \Omega$`, "Δ Θ Ω"],
  [
    "R5 named functions",
    String.raw`$\log \ln \sin \cos \tan \min \max \gcd$`,
    "log ln sin cos tan min max gcd",
  ],
  ["R5 modulo", String.raw`$a \bmod m$, $b \mod m$`, "a mod m, b mod m"],
  [
    "R5 leaves unknown commands as written",
    String.raw`\bigo{n} and \foo`,
    String.raw`\bigo{n} and \foo`,
  ],
  ["R6 drops math delimiters", String.raw`$x$ and \(y\) and \[z\]`, "x and y and z"],
  ["R7 braces", String.raw`\{a, b\}`, "{a, b}"],
  ["R7 other escapes", String.raw`100\% \#pivots a\_b \& c`, "100% #pivots a_b & c"],
  ["R7 keeps an escaped dollar", String.raw`costs \$5`, "costs $5"],
  ["R8 one-character superscript", String.raw`$2^{n}$`, "2^n"],
  ["R8 long superscript", String.raw`$2^{n+1}$`, "2^(n+1)"],
  ["R8 long subscript", String.raw`$a_{ij}$`, "a_(ij)"],
  ["R8 leaves bare exponents", "O(N^3)", "O(N^3)"],
  ["R8 sum with limits", String.raw`$\sum_{i=1}^{n} i$`, "Σ_(i=1)^n i"],
  ["R9 collapses spaces and tabs", "  a   b \t c  ", "a b c"],
  ["R9 drops empty lines", String.raw`\\ a \\ \\ b \\`, "a\nb"],
];

describe("latexToText rules", () => {
  for (const [rule, input, expected] of RULES) {
    it(`latexToText ${rule}`, () => {
      expect(latexToText(input)).toBe(expected);
    });
  }
});

describe("latexToText on KACTL headers", () => {
  it("latexToText strips the ConvexHull figure and keeps its text", () => {
    const description = [
      String.raw`\\\begin{minipage}{75mm}`,
      "Returns a vector of the points of the convex hull in counter-clockwise order.",
      "Points on the edge of the hull between two other points are not considered part of the hull.",
      String.raw`\end{minipage}`,
      String.raw`\begin{minipage}{15mm}`,
      String.raw`\vspace{-6mm}`,
      String.raw`\includegraphics[width=\textwidth]{content/geometry/ConvexHull}`,
      String.raw`\vspace{-6mm}`,
      String.raw`\end{minipage}`,
    ].join("\n");
    expect(latexToText(description)).toBe(
      "Returns a vector of the points of the convex hull in counter-clockwise order. Points on the edge of the hull between two other points are not considered part of the hull.",
    );
  });

  it("latexToText writes the FastSubsetTransform formula in Unicode", () => {
    const description = [
      "Transform to a basis with fast convolutions of the form",
      String.raw`$\displaystyle c[z] = \sum\nolimits_{z = x \oplus y} a[x] \cdot b[y]$,`,
      String.raw`where $\oplus$ is one of AND, OR, XOR. The size of $a$ must be a power of two.`,
    ].join("\n");
    expect(latexToText(description)).toBe(
      "Transform to a basis with fast convolutions of the form c[z] = Σ_(z = x ⊕ y) a[x] · b[y], where ⊕ is one of AND, OR, XOR. The size of a must be a power of two.",
    );
  });

  it("latexToText unwraps the FloydWarshall inline code", () => {
    const description = [
      "Calculates all-pairs shortest path in a directed graph that might have negative edge weights.",
      String.raw`Input is an distance matrix $m$, where $m[i][j] = \texttt{inf}$ if $i$ and $j$ are not adjacent.`,
      String.raw`As output, $m[i][j]$ is set to the shortest distance between $i$ and $j$, \texttt{inf} if no path,`,
      String.raw`or \texttt{-inf} if the path goes through a negative-weight cycle.`,
    ].join("\n");
    expect(latexToText(description)).toBe(
      "Calculates all-pairs shortest path in a directed graph that might have negative edge weights. Input is an distance matrix m, where m[i][j] = inf if i and j are not adjacent. As output, m[i][j] is set to the shortest distance between i and j, inf if no path, or -inf if the path goes through a negative-weight cycle.",
    );
  });

  it("latexToText keeps the FastDelaunay escaped braces", () => {
    expect(
      latexToText(
        String.raw`Returns triangles in order \{t[0][0], t[0][1], t[0][2], t[1][0], \dots\}, all counter-clockwise.`,
      ),
    ).toBe(
      "Returns triangles in order {t[0][0], t[0][1], t[0][2], t[1][0], …}, all counter-clockwise.",
    );
  });

  it("latexToText converts complexities", () => {
    expect(latexToText(String.raw`O(n \log n)`)).toBe("O(n log n)");
    expect(latexToText(String.raw`$O(\alpha(N))$`)).toBe("O(α(N))");
    expect(
      latexToText(
        String.raw`O(NM * \#pivots), where a pivot may be e.g. an edge relaxation. O(2^n) in the general case.`,
      ),
    ).toBe(
      "O(NM * #pivots), where a pivot may be e.g. an edge relaxation. O(2^n) in the general case.",
    );
  });
});
