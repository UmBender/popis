import type { Rng } from "../../core/rng";
import type { RegexDialect } from "../compile";
import type { TrocarItem } from "../types";
import { pad2 } from "./shared";

type TrocarBuilder = (rng: Rng, dialect: RegexDialect, id: string) => TrocarItem;

function makeTrocar(
  id: string,
  family: string,
  dialect: RegexDialect,
  prompt: string,
  cases: readonly { readonly before: string; readonly after: string }[],
  canonicalByDialect: Readonly<
    Record<RegexDialect, { readonly pattern: string; readonly replacement: string }>
  >,
  explanation: string,
): TrocarItem {
  const canon = canonicalByDialect[dialect];
  return {
    id,
    kind: "trocar",
    kc: "regex.trocar",
    family,
    dialect,
    mode: "search",
    prompt,
    cases,
    canonical: canon.pattern,
    canonicalReplacement: canon.replacement,
    canonicalByDialect,
    explanation,
  };
}

export const TROCAR_FAMILIES: readonly string[] = [
  "date-br",
  "collapse-spaces",
  "trim-trailing",
  "swap-pair",
  "case-to-caso",
];

export const TROCAR_BUILDERS: readonly TrocarBuilder[] = [
  (rng, dialect, id) => {
    const y1 = rng.int(2021, 2027);
    const m1 = pad2(rng.int(1, 12));
    const d1 = pad2(rng.int(1, 28));
    const y2 = rng.int(2020, 2026);
    const m2 = pad2(rng.int(1, 12));
    const d2 = pad2(rng.int(1, 28));
    return makeTrocar(
      id,
      "date-br",
      dialect,
      "Converta datas AAAA-MM-DD para DD/MM/AAAA usando grupos.",
      [
        { before: `${String(y1)}-${m1}-${d1}`, after: `${d1}/${m1}/${String(y1)}` },
        { before: `data=${String(y2)}-${m2}-${d2} ok`, after: `data=${d2}/${m2}/${String(y2)} ok` },
        { before: `${String(y1)}/${m1}/${d1}`, after: `${String(y1)}/${m1}/${d1}` },
      ],
      {
        python: { pattern: "(\\d{4})-(\\d{2})-(\\d{2})", replacement: "\\3/\\2/\\1" },
        ere: { pattern: "([0-9]{4})-([0-9]{2})-([0-9]{2})", replacement: "\\3/\\2/\\1" },
      },
      "\\3, \\2 e \\1 reorganizam dia, mês e ano capturados nos grupos.",
    );
  },
  (rng, dialect, id) => {
    const a = rng.int(1, 30);
    const b = rng.int(31, 90);
    const c = rng.int(1, 9);
    return makeTrocar(
      id,
      "collapse-spaces",
      dialect,
      "Troque sequências de dois ou mais espaços por um único espaço.",
      [
        { before: `${String(a)}   ${String(b)}`, after: `${String(a)} ${String(b)}` },
        { before: `a  b    ${String(c)}`, after: `a b ${String(c)}` },
        { before: `${String(a)} ${String(b)}`, after: `${String(a)} ${String(b)}` },
      ],
      {
        python: { pattern: " {2,}", replacement: " " },
        ere: { pattern: " {2,}", replacement: " " },
      },
      "Um espaço seguido de {2,} (ou dois espaços e +) reduz qualquer bloco a um espaço.",
    );
  },
  (rng, dialect, id) => {
    const a = rng.int(1, 50);
    const b = rng.int(51, 99);
    return makeTrocar(
      id,
      "trim-trailing",
      dialect,
      "Remova os espaços sobrando no fim de cada linha.",
      [
        { before: `x = ${String(a)};   `, after: `x = ${String(a)};` },
        { before: `  y = ${String(b)} `, after: `  y = ${String(b)}` },
        { before: `z = ${String(a)}`, after: `z = ${String(a)}` },
      ],
      {
        python: { pattern: " +$", replacement: "" },
        ere: { pattern: " +$", replacement: "" },
      },
      " +$ remove apenas os espaços no final sem tocar na indentação do início.",
    );
  },
  (rng, dialect, id) => {
    const k1 = rng.pick(["n", "k", "ans"]);
    const k2 = rng.pick(["dp", "sum", "cnt"]);
    const v1 = rng.int(1, 40);
    const v2 = rng.int(41, 99);
    return makeTrocar(
      id,
      "swap-pair",
      dialect,
      "Troque pares 'chave=valor' por 'valor:chave'.",
      [
        { before: `${k1}=${String(v1)}`, after: `${String(v1)}:${k1}` },
        {
          before: `${k1}=${String(v1)} ${k2}=${String(v2)}`,
          after: `${String(v1)}:${k1} ${String(v2)}:${k2}`,
        },
        { before: `${k2}:${String(v2)}`, after: `${k2}:${String(v2)}` },
      ],
      {
        python: { pattern: "([a-z]+)=(\\d+)", replacement: "\\2:\\1" },
        ere: { pattern: "([a-z]+)=([0-9]+)", replacement: "\\2:\\1" },
      },
      "Grupo 1 captura a chave, grupo 2 o número, e \\2:\\1 inverte os dois.",
    );
  },
  (rng, dialect, id) => {
    const n1 = rng.int(1, 15);
    const n2 = rng.int(16, 45);
    const v1 = rng.int(1, 90);
    const v2 = rng.int(100, 400);
    return makeTrocar(
      id,
      "case-to-caso",
      dialect,
      "Troque 'Case #N:' por 'Caso N:' preservando o resto da linha.",
      [
        {
          before: `Case #${String(n1)}: ${String(v1)}`,
          after: `Caso ${String(n1)}: ${String(v1)}`,
        },
        {
          before: `Case #${String(n2)}: ${String(v2)}`,
          after: `Caso ${String(n2)}: ${String(v2)}`,
        },
        { before: `Teste ${String(n1)}: OK`, after: `Teste ${String(n1)}: OK` },
      ],
      {
        python: { pattern: "Case #(\\d+):", replacement: "Caso \\1:" },
        ere: { pattern: "Case #([0-9]+):", replacement: "Caso \\1:" },
      },
      "O grupo 1 guarda o número do caso para reaproveitá-lo em 'Caso \\1:'.",
    );
  },
];
