import type { Rng } from "../../core/rng";
import type { RegexDialect } from "../compile";
import type { ExtrairItem } from "../types";

type ExtrairBuilder = (rng: Rng, dialect: RegexDialect, id: string) => ExtrairItem;

function makeExtrair(
  id: string,
  family: string,
  dialect: RegexDialect,
  prompt: string,
  cases: readonly { readonly line: string; readonly expected: string | null }[],
  canonicalByDialect: Readonly<Record<RegexDialect, string>>,
  explanation: string,
): ExtrairItem {
  return {
    id,
    kind: "extrair",
    kc: "regex.extrair",
    family,
    dialect,
    mode: "search",
    prompt,
    cases,
    canonical: canonicalByDialect[dialect],
    canonicalByDialect,
    explanation,
  };
}

export const EXTRAIR_FAMILIES: readonly string[] = [
  "case-answer",
  "time-ms",
  "quoted-name",
  "flag-seed",
  "bracket-tag",
];

export const EXTRAIR_BUILDERS: readonly ExtrairBuilder[] = [
  (rng, dialect, id) => {
    const n1 = rng.int(1, 9);
    const n2 = rng.int(10, 49);
    const n3 = rng.int(50, 99);
    const v1 = rng.int(1, 99);
    const v2 = -rng.int(10, 99);
    const v3 = rng.int(100, 500);
    return makeExtrair(
      id,
      "case-answer",
      dialect,
      "Extraia no grupo 1 o número de resposta após 'Case #N: '.",
      [
        { line: `Case #${String(n1)}: ${String(v1)}`, expected: String(v1) },
        { line: `Case #${String(n2)}: ${String(v2)}`, expected: String(v2) },
        { line: `Case #${String(n3)}: ${String(v3)}`, expected: String(v3) },
        { line: `Case ${String(n1)}: ${String(v1)}`, expected: null },
      ],
      { python: "Case #\\d+: (-?\\d+)", ere: "Case #[0-9]+: (-?[0-9]+)" },
      "O sinal opcional -? dentro do grupo 1 captura também respostas negativas.",
    );
  },
  (rng, dialect, id) => {
    const t1 = rng.int(10, 99);
    const t2 = rng.int(100, 999);
    const t3 = rng.int(1, 9);
    return makeExtrair(
      id,
      "time-ms",
      dialect,
      "Extraia no grupo 1 o tempo em milissegundos de 'time=Nms'.",
      [
        { line: `run=1 time=${String(t1)}ms status=OK`, expected: String(t1) },
        { line: `run=2 time=${String(t2)}ms status=TLE`, expected: String(t2) },
        { line: `time=${String(t3)}ms`, expected: String(t3) },
        { line: `run=4 time=${String(t1)}s status=OK`, expected: null },
      ],
      { python: "time=(\\d+)ms", ere: "time=([0-9]+)ms" },
      "Deixe 'time=' e 'ms' fora dos parênteses para o grupo 1 conter só os dígitos.",
    );
  },
  (rng, dialect, id) => {
    const f1 = rng.pick(["graph.h", "dsu.hpp", "seg.h"]);
    const f2 = rng.pick(["io.h", "fft.hpp", "math.h"]);
    const f3 = rng.pick(["debug.h", "flow.h", "tree.h"]);
    return makeExtrair(
      id,
      "quoted-name",
      dialect,
      "Extraia no grupo 1 o nome de arquivo entre aspas duplas.",
      [
        { line: `#include "${f1}"`, expected: f1 },
        { line: `open("${f2}")`, expected: f2 },
        { line: `file="${f3}" ok`, expected: f3 },
        { line: "#include <vector>", expected: null },
      ],
      { python: '"([^"]+)"', ere: '"([^"]+)"' },
      '[^"]+ casa tudo até a próxima aspa, evitando captura gulosa demais.',
    );
  },
  (rng, dialect, id) => {
    const s1 = rng.int(1, 99);
    const s2 = rng.int(100, 999);
    const s3 = rng.int(1000, 9999);
    return makeExtrair(
      id,
      "flag-seed",
      dialect,
      "Extraia no grupo 1 o número passado em '--seed=N'.",
      [
        { line: `./gen --seed=${String(s1)} --fast`, expected: String(s1) },
        { line: `run --n=5 --seed=${String(s2)}`, expected: String(s2) },
        { line: `--seed=${String(s3)} ok`, expected: String(s3) },
        { line: `./gen --limit=${String(s1)}`, expected: null },
      ],
      { python: "--seed=(\\d+)", ere: "--seed=([0-9]+)" },
      "Ancorar no prefixo --seed= evita pegar o valor de outras flags.",
    );
  },
  (rng, dialect, id) => {
    const c1 = rng.int(1, 20);
    const c2 = rng.int(21, 50);
    const c3 = rng.int(51, 90);
    return makeExtrair(
      id,
      "bracket-tag",
      dialect,
      "Extraia no grupo 1 o veredito em maiúsculas dentro de colchetes '[...]'.",
      [
        { line: `[WA] caso ${String(c1)}`, expected: "WA" },
        { line: `[TLE] caso ${String(c2)}`, expected: "TLE" },
        { line: `[RTE] caso ${String(c3)}`, expected: "RTE" },
        { line: `(WA) caso ${String(c1)}`, expected: null },
      ],
      { python: "\\[([A-Z]+)\\]", ere: "\\[([A-Z]+)\\]" },
      "Colchetes literais precisam de escape \\[ e \\].",
    );
  },
];
