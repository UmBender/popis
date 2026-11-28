import { mEx, p, SNIP_BFS, SNIP_BS, SNIP_PARA, type Unit } from "./shared";

// Unit 6: Arquivo (Movimento 6)
export const U6_FILE: Unit = {
  id: "u6-file",
  number: 6,
  title: "Arquivo",
  level: 6,
  lessons: [
    {
      id: "motion-file-lines",
      unitId: "u6-file",
      title: "Ir para o topo, fim ou linha n: gg, G e {n}G",
      explanation:
        "gg vai à primeira linha do arquivo, G vai à última e {n}G vai direto à linha de número n. Ideal para ir a uma linha apontada pelo compilador.",
      helpKeys: ["gg", "G", "{n}G"],
      commands: ["gg", "G", "{n}G"],
      example: {
        kind: "motion",
        level: 6,
        lines: SNIP_BFS,
        start: p(0, 0),
        keys: "G2Ggg",
        target: p(0, 0),
      },
      exercises: [
        mEx(6, SNIP_BFS, p(0, 0), p(3, 0), "G"),
        mEx(6, SNIP_BFS, p(3, 0), p(0, 0), "gg"),
        mEx(6, SNIP_BFS, p(0, 0), p(2, 0), "3G"),
      ],
      practice: { drill: "motion", level: 6 },
    },
    {
      id: "motion-paragraphs",
      unitId: "u6-file",
      title: "Saltar blocos de código: { e }",
      explanation:
        "{ volta à linha vazia anterior e } avança à próxima linha vazia. Em arquivos com várias funções separadas por linha em branco, você pula de função em função.",
      helpKeys: ["{", "}"],
      commands: ["{", "}"],
      example: {
        kind: "motion",
        level: 6,
        lines: SNIP_PARA,
        start: p(0, 0),
        keys: "}{",
        target: p(0, 0),
      },
      exercises: [
        mEx(6, SNIP_PARA, p(0, 0), p(3, 0), "}"),
        mEx(6, SNIP_PARA, p(5, 4), p(3, 0), "{"),
        mEx(6, SNIP_PARA, p(0, 0), p(6, 0), "}}"),
      ],
      practice: { drill: "motion", level: 6 },
    },
    {
      id: "motion-match",
      unitId: "u6-file",
      title: "Saltar para o par correspondente: %",
      explanation:
        "% leva o cursor ao parêntese, colchete ou chave que abre ou fecha o par atual. Funciona até quando o cursor está antes do delimitador na mesma linha.",
      helpKeys: ["%"],
      commands: ["%"],
      example: {
        kind: "motion",
        level: 6,
        lines: SNIP_BS,
        start: p(1, 17),
        keys: "%",
        target: p(4, 0),
      },
      exercises: [
        mEx(6, SNIP_BS, p(1, 17), p(4, 0), "%"),
        mEx(6, SNIP_BS, p(4, 0), p(1, 17), "%"),
        mEx(6, ["int mid = (lo + hi) / 2;"], p(0, 10), p(0, 18), "%"),
      ],
      practice: { drill: "motion", level: 6 },
    },
  ],
};
