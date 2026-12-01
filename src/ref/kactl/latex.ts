/** Greek letters, operators and function names, by command name (R5). */
const SYMBOLS: Readonly<Record<string, string>> = Object.fromEntries(
  (
    [
      ["le leq", "≤"],
      ["ge geq", "≥"],
      ["ne neq", "≠"],
      ["cdot", "·"],
      ["times", "×"],
      ["oplus", "⊕"],
      ["sum", "Σ"],
      ["prod", "Π"],
      ["dots ldots cdots", "…"],
      ["infty", "∞"],
      ["in", "∈"],
      ["pm", "±"],
      ["to rightarrow", "→"],
      ["leftarrow", "←"],
      ["Rightarrow", "⇒"],
      ["approx", "≈"],
      ["equiv", "≡"],
      ["lfloor", "⌊"],
      ["rfloor", "⌋"],
      ["lceil", "⌈"],
      ["rceil", "⌉"],
      ["alpha", "α"],
      ["beta", "β"],
      ["gamma", "γ"],
      ["delta", "δ"],
      ["epsilon varepsilon", "ε"],
      ["lambda", "λ"],
      ["mu", "μ"],
      ["pi", "π"],
      ["phi varphi", "φ"],
      ["sigma", "σ"],
      ["theta", "θ"],
      ["omega", "ω"],
      ["Delta", "Δ"],
      ["Theta", "Θ"],
      ["Omega", "Ω"],
      ["log", "log"],
      ["ln", "ln"],
      ["sin", "sin"],
      ["cos", "cos"],
      ["tan", "tan"],
      ["min", "min"],
      ["max", "max"],
      ["gcd", "gcd"],
      ["bmod mod", "mod"],
    ] as const
  ).flatMap(([names, text]) => names.split(" ").map((name) => [name, text])),
);

const group = (text: string) => (text.length > 1 ? `(${text})` : text);

/** LaTeX of the KACTL headers as plain text, rules R0–R9 of the T63 spec. */
export function latexToText(source: string): string {
  const text = source
    // R0, R1
    .replace(/\r?\n/g, " ")
    .replace(/\\\\/g, "\n")
    // R2
    .replace(/\\begin\{minipage\}(?:\{[^{}]*\})?|\\end\{minipage\}/g, "")
    .replace(/\\includegraphics(?![A-Za-z])(?:\[[^\]]*\])?\{[^{}]*\}/g, "")
    .replace(/\\[vh]space\{[^{}]*\}/g, "")
    .replace(/\\(?:displaystyle|nolimits|left|right)(?![A-Za-z])|\\!/g, "")
    .replace(/\\[,; ]/g, " ")
    // R3
    .replace(
      /\\(?:texttt|textbf|textit|emph|text|mathrm|mathbf|mathit|operatorname)\{([^{}]*)\}/g,
      "$1",
    )
    // R4
    .replace(
      /\\frac\{([^{}]*)\}\{([^{}]*)\}/g,
      (_, a: string, b: string) => `${group(a)}/${group(b)}`,
    )
    .replace(/\\sqrt\{([^{}]*)\}/g, (_, x: string) => `√${group(x)}`)
    .replace(/\\binom\{([^{}]*)\}\{([^{}]*)\}/g, "C($1, $2)")
    // R5
    .replace(/\\([A-Za-z]+)/g, (whole: string, name: string) =>
      Object.hasOwn(SYMBOLS, name) ? (SYMBOLS[name] ?? whole) : whole,
    )
    // R6
    .replace(/(?<!\\)\$|\\[()[\]]/g, "")
    // R7
    .replace(/\\([{}#%_&$])/g, "$1")
    // R8
    .replace(/([\^_])\{([^{}]*)\}/g, (_, mark: string, x: string) => `${mark}${group(x)}`);
  // R9
  return text
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter((line) => line !== "")
    .join("\n");
}
