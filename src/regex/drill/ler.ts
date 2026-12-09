import type { Rng } from "../../core/rng";
import { compile, type MatchMode, type RegexDialect } from "../compile";
import type { LerItem } from "../types";

type LerBuilder = (rng: Rng, dialect: RegexDialect, id: string) => LerItem;

function makeLer(
  id: string,
  family: string,
  dialect: RegexDialect,
  mode: MatchMode,
  pattern: string,
  lines: readonly string[],
  explanation: string,
): LerItem {
  const compiled = compile(pattern, dialect, mode);
  if (!compiled.ok) throw new Error(`invalid ler pattern ${pattern}: ${compiled.error}`);
  const expected = lines.map((l) => compiled.matcher.test(l));
  const indices = expected
    .map((ok, i) => (ok ? String(i + 1) : null))
    .filter((x): x is string => x !== null);
  return {
    id,
    kind: "ler",
    kc: "regex.ler",
    family,
    dialect,
    mode,
    prompt: "Marque todas as linhas em que a expressão abaixo casa.",
    pattern,
    lines,
    expected,
    canonical: `linhas ${indices.join(", ")}`,
    explanation,
  };
}

export const LER_FAMILIES: readonly string[] = [
  "dot",
  "anchors",
  "quantifier",
  "bounds",
  "negated-class",
  "alternation",
  "word-boundary",
];

export const LER_BUILDERS: readonly LerBuilder[] = [
  (rng, dialect, id) => {
    const ch = rng.pick(["a", "x", "p"]);
    const tail = rng.pick(["b", "y", "q"]);
    const escaped = rng.int(0, 1) === 1;
    const pat = escaped ? `${ch}\\.${tail}` : `${ch}.${tail}`;
    return makeLer(
      id,
      "dot",
      dialect,
      "search",
      pat,
      [`${ch}.${tail}`, `${ch}5${tail}`, `_${ch}.${tail}_`, `${ch}${tail}`, `${ch}..${tail}`],
      escaped
        ? "\\. casa apenas ponto literal."
        : "Ponto sem escape casa qualquer caractere (inclusive dígito ou ponto).",
    );
  },
  (rng, dialect, id) => {
    const w = rng.pick(["ok", "wa", "ac"]);
    const other = w === "ok" ? "ko" : "ok";
    const anchored = rng.int(0, 1) === 1;
    const pat = anchored ? `^${w}$` : w;
    return makeLer(
      id,
      "anchors",
      dialect,
      "search",
      pat,
      [w, `${w}!`, `x${w}`, ` ${w} `, other],
      anchored
        ? "^ e $ exigem que a linha inteira seja exatamente a palavra."
        : "Sem âncoras, search casa em qualquer posição da linha.",
    );
  },
  (rng, dialect, id) => {
    const a = rng.pick(["a", "b", "c"]);
    const b = rng.pick(["x", "y", "z"]);
    const q = rng.pick(["+", "*", "?"]);
    const pat = `^${a}${b}${q}$`;
    return makeLer(
      id,
      "quantifier",
      dialect,
      "search",
      pat,
      [a, `${a}${b}`, `${a}${b}${b}`, `${a}${b}${b}${b}`, `${b}${a}`],
      q === "+"
        ? "+ exige uma ou mais ocorrências."
        : q === "*"
          ? "* aceita zero ou mais ocorrências."
          : "? aceita zero ou uma ocorrência.",
    );
  },
  (rng, dialect, id) => {
    const d = dialect === "python" ? "\\d" : "[0-9]";
    const pat = `^${d}{2,3}$`;
    const n1 = rng.int(1, 9);
    const n2 = rng.int(10, 99);
    const n3 = rng.int(100, 999);
    const n4 = rng.int(1000, 9999);
    return makeLer(
      id,
      "bounds",
      dialect,
      "search",
      pat,
      [String(n1), String(n2), String(n3), String(n4), `${String(n2)}a`],
      "{2,3} exige exatamente 2 ou 3 dígitos na linha inteira.",
    );
  },
  (rng, dialect, id) => {
    const pat = dialect === "python" ? "^[^\\d]+$" : "^[^0-9]+$";
    const n = rng.int(1, 9);
    return makeLer(
      id,
      "negated-class",
      dialect,
      "search",
      pat,
      ["abc", `a${String(n)}c`, "ok_test", "", `-${String(n)}`],
      "O ^ dentro de [...] nega a classe, e + exige ao menos um caractere.",
    );
  },
  (rng, dialect, id) => {
    const a = rng.pick(["WA", "RE"]);
    const b = rng.pick(["TLE", "MLE"]);
    const pat = `^(${a}|${b})$`;
    return makeLer(
      id,
      "alternation",
      dialect,
      "search",
      pat,
      [a, b, `${a}${b}`, `caso ${a}`, "AC"],
      "Parênteses aplicam ^ e $ às duas alternativas igualmente.",
    );
  },
  (rng, dialect, id) => {
    const pat = dialect === "python" ? "\\bcat\\b" : "^[[:upper:]][[:digit:]]+$";
    const n1 = rng.int(1, 9);
    const n2 = rng.int(10, 99);
    return dialect === "python"
      ? makeLer(
          id,
          "word-boundary",
          dialect,
          "search",
          pat,
          ["cat", "my cat!", "scatter", "cat_1", "a-cat"],
          "\\b exige fronteira entre caractere de palavra (\\w) e não-palavra; '_' pertence a \\w.",
        )
      : makeLer(
          id,
          "posix-class",
          dialect,
          "search",
          pat,
          [`A${String(n1)}`, `Z${String(n2)}`, `a${String(n1)}`, "AB", `A${String(n1)}x`],
          "[[:upper:]] casa só maiúscula ASCII e [[:digit:]]+ um ou mais dígitos.",
        );
  },
];
