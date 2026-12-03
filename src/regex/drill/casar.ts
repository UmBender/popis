import type { Rng } from "../../core/rng";
import type { MatchMode, RegexDialect } from "../compile";
import type { CasarItem } from "../types";
import { pad2 } from "./shared";

type CasarBuilder = (rng: Rng, dialect: RegexDialect, id: string) => CasarItem;

function makeCasar(
  id: string,
  family: string,
  dialect: RegexDialect,
  mode: MatchMode,
  prompt: string,
  positive: readonly string[],
  negative: readonly string[],
  canonicalByDialect: Readonly<Record<RegexDialect, string>>,
  explanation: string,
): CasarItem {
  return {
    id,
    kind: "casar",
    kc: "regex.casar",
    family,
    dialect,
    mode,
    prompt,
    positive,
    negative,
    canonical: canonicalByDialect[dialect],
    canonicalByDialect,
    explanation,
  };
}

export const CASAR_BUILDERS: readonly (readonly [string, CasarBuilder])[] = [
  [
    "signed-int",
    (rng, dialect, id) => {
      const a = rng.int(10, 99);
      const b = rng.int(1, 89);
      const c = rng.int(100, 999);
      return makeCasar(
        id,
        "signed-int",
        dialect,
        "search",
        "Número inteiro com sinal opcional (linha inteira).",
        [String(a), `-${String(b)}`, `+${String(c)}`, "0"],
        [`${String(a)}a`, "+", `--${String(b)}`, `${String(b)}.5`, ` ${String(a)}`],
        { python: "^[+-]?\\d+$", ere: "^[+-]?[0-9]+$" },
        "Âncoras ^ e $ garantem que nada sobre antes ou depois dos dígitos.",
      );
    },
  ],
  [
    "decimal",
    (rng, dialect, id) => {
      const a = rng.int(1, 49);
      const b = rng.int(10, 99);
      const c = rng.int(1, 9);
      const d = rng.int(10, 99);
      const e = rng.int(0, 9);
      return makeCasar(
        id,
        "decimal",
        dialect,
        "search",
        "Número decimal com sinal opcional e ponto obrigatório (linha inteira).",
        [`${String(a)}.${String(b)}`, `-${String(e)}.${String(c)}`, `+${String(d)}.05`],
        [
          `${String(a)}a${String(b)}`,
          `${String(a)}.`,
          `.${String(b)}`,
          `${String(a)}.${String(b)}x`,
          String(a),
        ],
        { python: "^[+-]?\\d+\\.\\d+$", ere: "^[+-]?[0-9]+\\.[0-9]+$" },
        "Escapar o ponto (\\.) evita casar letras no meio do número.",
      );
    },
  ],
  [
    "sci-num",
    (rng, dialect, id) => {
      const m1 = rng.int(1, 9);
      const f1 = rng.int(1, 9);
      const e1 = rng.int(2, 12);
      const m2 = rng.int(1, 9);
      const e2 = rng.int(3, 18);
      const m3 = rng.int(1, 9);
      const f3 = rng.int(10, 99);
      const e3 = rng.int(1, 9);
      return makeCasar(
        id,
        "sci-num",
        dialect,
        "search",
        "Número em notação científica (ex.: 1.5e-9 ou 3E+12, linha inteira).",
        [
          `${String(m1)}.${String(f1)}e-${String(e1)}`,
          `${String(m2)}E+${String(e2)}`,
          `-${String(m3)}.${String(f3)}e${String(e3)}`,
        ],
        [
          `${String(m1)}a${String(f1)}e-${String(e1)}`,
          `${String(m1)}.${String(f1)}e`,
          `e${String(e2)}`,
          `${String(m1)}.${String(f1)}e-${String(e1)}x`,
          `${String(m2)}E+-${String(e2)}`,
        ],
        {
          python: "^[+-]?\\d+(\\.\\d+)?[eE][+-]?\\d+$",
          ere: "^[+-]?[0-9]+(\\.[0-9]+)?[eE][+-]?[0-9]+$",
        },
        "A parte decimal (\\.\\d+)? é opcional, mas o expoente após e/E é obrigatório.",
      );
    },
  ],
  [
    "case-header",
    (rng, dialect, id) => {
      const n1 = rng.int(1, 19);
      const n2 = rng.int(20, 49);
      const n3 = rng.int(50, 99);
      const v1 = rng.int(1, 95);
      const v2 = rng.int(100, 990);
      const v3 = rng.int(0, 9);
      return makeCasar(
        id,
        "case-header",
        dialect,
        "search",
        "Linha de resposta no formato 'Case #N: V' com inteiros não negativos.",
        [
          `Case #${String(n1)}: ${String(v1)}`,
          `Case #${String(n2)}: ${String(v2)}`,
          `Case #${String(n3)}: ${String(v3)}`,
        ],
        [
          `Case ${String(n1)}: ${String(v1)}`,
          `Case #${String(n1)}: `,
          `case #${String(n1)}: ${String(v1)}`,
          `Case #${String(n1)}: ${String(v1)}x`,
          `Case #: ${String(v2)}`,
        ],
        { python: "^Case #\\d+: \\d+$", ere: "^Case #[0-9]+: [0-9]+$" },
        "Case e # são literais, seguidos de dígitos antes e depois de ': '.",
      );
    },
  ],
  [
    "test-status",
    (rng, dialect, id) => {
      const n1 = rng.int(1, 15);
      const n2 = rng.int(16, 40);
      const n3 = rng.int(41, 80);
      return makeCasar(
        id,
        "test-status",
        dialect,
        "search",
        "Linha de log de teste aprovado no formato 'Teste N: OK'.",
        [`Teste ${String(n1)}: OK`, `Teste ${String(n2)}: OK`, `Teste ${String(n3)}: OK`],
        [
          `Teste ${String(n1)}: WA`,
          `Teste ${String(n1)}: OK!`,
          `Teste ${String(n1)} OK`,
          "Teste : OK",
          `teste ${String(n2)}: OK`,
        ],
        { python: "^Teste \\d+: OK$", ere: "^Teste [0-9]+: OK$" },
        "Ancorar o fim ($) impede aceitar 'OK!' ou sufixos extras.",
      );
    },
  ],
  [
    "diff-line",
    (rng, dialect, id) => {
      const v1 = rng.int(1, 99);
      const v2 = rng.int(100, 999);
      const v3 = rng.int(1, 50);
      return makeCasar(
        id,
        "diff-line",
        dialect,
        "search",
        "Linha de conteúdo do diff tradicional (começa com '< ' ou '> ' e tem texto).",
        [`< ${String(v1)}`, `> ${String(v2)}`, `< ans=${String(v3)}`],
        [`a< ${String(v1)}`, `<${String(v1)}`, "< ", "---", "3c3"],
        { python: "^[<>] .+$", ere: "^[<>] .+$" },
        "^[<>] ancora o marcador no início e .+ exige ao menos um caractere após o espaço.",
      );
    },
  ],
  [
    "judge-log",
    (rng, dialect, id) => {
      const n1 = rng.int(1, 20);
      const n2 = rng.int(21, 50);
      const n3 = rng.int(51, 90);
      return makeCasar(
        id,
        "judge-log",
        dialect,
        "search",
        "Linha de falha do juiz no formato 'caso N: WA', 'TLE' ou 'RTE'.",
        [`caso ${String(n1)}: WA`, `caso ${String(n2)}: TLE`, `caso ${String(n3)}: RTE`],
        [
          `caso ${String(n1)}: AC`,
          `caso ${String(n1)}: WAA`,
          `caso ${String(n2)}: TLE!`,
          "caso : WA",
          `caso ${String(n3)}: OK`,
        ],
        { python: "^caso \\d+: (WA|TLE|RTE)$", ere: "^caso [0-9]+: (WA|TLE|RTE)$" },
        "Os parênteses limitam a alternância | apenas ao veredito final.",
      );
    },
  ],
  [
    "date",
    (rng, dialect, id) => {
      const y1 = rng.int(2020, 2029);
      const m1 = rng.int(1, 9);
      const d1 = rng.int(10, 28);
      const y2 = rng.int(2015, 2025);
      const m2 = rng.int(10, 12);
      const d2 = rng.int(1, 9);
      const y3 = rng.int(2021, 2028);
      const m3 = rng.int(1, 9);
      const d3 = rng.int(1, 9);
      const p1 = `${String(y1)}-${pad2(m1)}-${pad2(d1)}`;
      return makeCasar(
        id,
        "date",
        dialect,
        "search",
        "Data no formato AAAA-MM-DD (quatro, dois e dois dígitos, linha inteira).",
        [p1, `${String(y2)}-${pad2(m2)}-${pad2(d2)}`, `${String(y3)}-${pad2(m3)}-${pad2(d3)}`],
        [
          `${String(y1)}/${pad2(m1)}/${pad2(d1)}`,
          `${p1}0`,
          `${String(y1)}a${pad2(m1)}-${pad2(d1)}`,
          `${String(y1).slice(2)}-${pad2(m1)}-${pad2(d1)}`,
          `${String(y1)}-${String(m1)}-${pad2(d1)}`,
        ],
        { python: "^\\d{4}-\\d{2}-\\d{2}$", ere: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" },
        "{4} e {2} fixam a quantidade exata de dígitos em cada bloco.",
      );
    },
  ],
  [
    "time",
    (rng, dialect, id) => {
      const h1 = rng.int(1, 9);
      const m1 = rng.int(10, 59);
      const s1 = rng.int(10, 59);
      const h2 = rng.int(10, 23);
      const m2 = rng.int(0, 9);
      const s2 = rng.int(0, 59);
      const h3 = rng.int(10, 23);
      const m3 = rng.int(10, 59);
      const s3 = rng.int(0, 9);
      const p1 = `${pad2(h1)}:${pad2(m1)}:${pad2(s1)}`;
      return makeCasar(
        id,
        "time",
        dialect,
        "fullmatch",
        "Horário no formato HH:MM:SS (dois dígitos por campo, modo fullmatch).",
        [p1, `${pad2(h2)}:${pad2(m2)}:${pad2(s2)}`, `${pad2(h3)}:${pad2(m3)}:${pad2(s3)}`],
        [
          `${pad2(h1)}-${pad2(m1)}:${pad2(s1)}`,
          `${p1}0`,
          `${pad2(h1)}:${pad2(m1)}`,
          `${String(h1)}:${pad2(m1)}:${pad2(s1)}`,
          `ab:${pad2(m1)}:${pad2(s1)}`,
        ],
        { python: "\\d{2}:\\d{2}:\\d{2}", ere: "[0-9]{2}:[0-9]{2}:[0-9]{2}" },
        "No modo fullmatch a linha inteira já precisa casar sem precisar de ^ e $.",
      );
    },
  ],
  [
    "cpp-ident",
    (rng, dialect, id) => {
      const n1 = rng.int(1, 9);
      const n2 = rng.int(10, 99);
      const ch = rng.pick(["A", "B", "X", "Z"]);
      const p1 = `cnt_${String(n1)}`;
      const p2 = `_dp${String(n2)}`;
      const p3 = `solve${ch}`;
      return makeCasar(
        id,
        "cpp-ident",
        dialect,
        "search",
        "Identificador válido de C++ (começa com letra ou '_', seguido de letras, dígitos ou '_').",
        [p1, p2, p3],
        [`1${p2}`, `cnt-${String(n1)}`, `cnt ${String(n1)}`, `${String(n1)}${String(n2)}`, "a.b"],
        { python: "^[A-Za-z_]\\w*$", ere: "^[A-Za-z_][A-Za-z0-9_]*$" },
        "O primeiro caractere não pode ser dígito; os seguintes podem usar letras, dígitos ou '_'.",
      );
    },
  ],
  [
    "ipv4",
    (rng, dialect, id) => {
      const a = rng.int(10, 192);
      const b = rng.int(0, 168);
      const c = rng.int(0, 99);
      const d = rng.int(1, 254);
      const e = rng.int(1, 99);
      const p1 = `${String(a)}.${String(b)}.${String(c)}.${String(d)}`;
      return makeCasar(
        id,
        "ipv4",
        dialect,
        "search",
        "Endereço IPv4 (quatro blocos de 1 a 3 dígitos separados por ponto).",
        [p1, `127.0.0.${String(e)}`, `10.${String(e)}.0.1`],
        [
          `${String(a)}a${String(b)}.${String(c)}.${String(d)}`,
          `${String(a)}.${String(b)}.${String(c)}.`,
          `${String(a)}.${String(b)}.${String(c)}`,
          `${String(a)}.${String(b)}.${String(c)}.1234`,
          `${p1}.1`,
        ],
        {
          python: "^(\\d{1,3}\\.){3}\\d{1,3}$",
          ere: "^([0-9]{1,3}\\.){3}[0-9]{1,3}$",
        },
        "Repetir o grupo (bloco + ponto literal) 3 vezes deixa o padrão curto e exato.",
      );
    },
  ],
  [
    "repeated-token",
    (rng, dialect, id) => {
      const w = rng.pick(["ok", "wa", "no", "ha"]);
      return makeCasar(
        id,
        "repeated-token",
        dialect,
        "search",
        `Palavra '${w}' repetida duas ou mais vezes, separada por espaços (linha inteira).`,
        [`${w} ${w}`, `${w} ${w} ${w}`, `${w}  ${w}`],
        [w, `${w}_${w}`, `${w}${w}`, `${w} ${w}!`, `${w} ${w}x`],
        { python: `^${w}( +${w})+$`, ere: `^${w}( +${w})+$` },
        "O + exige pelo menos uma repetição depois da primeira ocorrência.",
      );
    },
  ],
  [
    "blank-line",
    (_rng, dialect, id) =>
      makeCasar(
        id,
        "blank-line",
        dialect,
        "search",
        "Linha em branco (vazia ou contendo apenas espaços).",
        ["", " ", "   "],
        [".", " a", "  x", "0"],
        { python: "^\\s*$", ere: "^[[:space:]]*$" },
        "^\\s*$ (ou ^[[:space:]]*$ no grep -E) aceita zero ou mais espaços entre início e fim.",
      ),
  ],
  [
    "trailing-space",
    (rng, dialect, id) => {
      const n1 = rng.int(1, 50);
      const n2 = rng.int(10, 99);
      const n3 = rng.int(1, 9);
      return makeCasar(
        id,
        "trailing-space",
        dialect,
        "search",
        "Linha com um ou mais espaços sobrando no final.",
        [`int x = ${String(n1)}; `, `ans = ${String(n2)}  `, `ok_${String(n3)} `],
        [`int x = ${String(n1)};`, ` ans = ${String(n2)}`, `ok_${String(n3)}`, "a b"],
        { python: " +$", ere: " +$" },
        "Ancorar com $ garante que o espaço esteja exatamente no fim da linha.",
      );
    },
  ],
];

export const CASAR_FAMILIES: readonly string[] = CASAR_BUILDERS.map(([name]) => name);
