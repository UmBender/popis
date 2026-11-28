import { mEx, p, SNIP_BFS, SNIP_BS, type Unit } from "./shared";

// Unit 7: Busca (Movimento 7)
export const U7_SEARCH: Unit = {
  id: "u7-search",
  number: 7,
  title: "Busca",
  level: 7,
  lessons: [
    {
      id: "motion-search",
      unitId: "u7-search",
      title: "Buscar texto no arquivo: / e ?",
      explanation:
        "/texto<CR> busca para frente e ?texto<CR> busca para trás no buffer inteiro. Em arquivos grandes, buscar 2 ou 3 letras do identificador é mais rápido que contar linhas.",
      helpKeys: ["/", "?"],
      commands: ["/", "?"],
      example: {
        kind: "motion",
        level: 7,
        lines: SNIP_BS,
        start: p(0, 0),
        keys: "/mid<CR>",
        target: p(2, 8),
      },
      exercises: [
        mEx(7, SNIP_BS, p(0, 0), p(2, 8), "/mid<CR>"),
        mEx(7, SNIP_BS, p(3, 20), p(1, 0), "?while<CR>"),
        mEx(7, SNIP_BFS, p(0, 0), p(3, 2), "/push<CR>"),
      ],
      practice: { drill: "motion", level: 7 },
    },
    {
      id: "motion-search-next",
      unitId: "u7-search",
      title: "Próxima e anterior ocorrência: n e N",
      explanation:
        "Depois de uma busca com / ou ?, n salta para a próxima ocorrência na mesma direção e N vai na direção oposta. Útil para revisar todos os usos de uma variável.",
      helpKeys: ["n", "N"],
      commands: ["n", "N"],
      example: {
        kind: "motion",
        level: 7,
        lines: SNIP_BS,
        start: p(0, 0),
        keys: "/mid<CR>n",
        target: p(3, 10),
      },
      exercises: [
        mEx(7, SNIP_BS, p(0, 0), p(3, 10), "/mid<CR>n"),
        mEx(7, SNIP_BS, p(0, 0), p(2, 8), "/mid<CR>nN"),
        mEx(7, SNIP_BFS, p(0, 0), p(2, 0), "/dist<CR>n"),
      ],
      practice: { drill: "motion", level: 7 },
    },
    {
      id: "motion-search-word",
      unitId: "u7-search",
      title: "Buscar a palavra sob o cursor: * e #",
      explanation:
        "* busca para frente a palavra inteira sob o cursor e # busca para trás, sem precisar digitar o nome. Excelente para acompanhar onde uma variável é atualizada.",
      helpKeys: ["*", "#"],
      commands: ["*", "#"],
      example: {
        kind: "motion",
        level: 7,
        lines: SNIP_BS,
        start: p(0, 12),
        keys: "*",
        target: p(1, 13),
      },
      exercises: [
        mEx(7, SNIP_BS, p(0, 12), p(1, 13), "*"),
        mEx(7, SNIP_BS, p(2, 20), p(1, 13), "#"),
        mEx(7, SNIP_BS, p(0, 4), p(1, 7), "*"),
      ],
      practice: { drill: "motion", level: 7 },
    },
  ],
};
