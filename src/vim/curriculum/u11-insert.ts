import { eEx, p, type Unit } from "./shared";

// Unit 11: Inserção
export const U11_INSERT: Unit = {
  id: "u11-insert",
  number: 11,
  title: "Inserção",
  lessons: [
    {
      id: "edit-insert-line",
      unitId: "u11-insert",
      title: "Inserir nas pontas e abrir linhas: I, A, o e O",
      explanation:
        "I insere no início do texto da linha, A no fim da linha, o abre uma linha nova abaixo e O abre acima. Ideais para comentar com I//, fechar com A; ou adicionar uma linha de código.",
      helpKeys: ["I", "A", "o", "O"],
      commands: ["I", "A", "o", "O"],
      example: {
        kind: "edit",
        lines: ["    int ans = 0"],
        start: p(0, 8),
        keys: "A;<Esc>I// <Esc>",
        after: ["    // int ans = 0;"],
      },
      exercises: [
        eEx(["    cin >> n"], p(0, 6), ["    cin >> n;"], "A;<Esc>"),
        eEx(["    cerr << x;"], p(0, 10), ["    // cerr << x;"], "I// <Esc>"),
        eEx(["int n;"], p(0, 2), ["int n;", "cin >> n;"], "ocin >> n;<Esc>"),
      ],
      practice: { drill: "edit", kinds: ["append-semicolon", "comment-line", "open-line"] },
    },
    {
      id: "edit-change-short",
      unitId: "u11-insert",
      title: "Atalhos de troca e corte: s, S, C e D",
      explanation:
        "s troca o caractere sob o cursor, S troca a linha toda, C troca até o fim da linha e D apaga até o fim da linha. Trocar < por <= com s<=<Esc> ou cortar o resto da linha com D economiza teclas.",
      helpKeys: ["s", "D"],
      commands: ["s", "S", "C", "D"],
      example: {
        kind: "edit",
        lines: ["if (a < b) // debug"],
        start: p(0, 11),
        keys: "D",
        after: ["if (a < b) "],
      },
      exercises: [
        eEx(["int x = 0; // old"], p(0, 10), ["int x = 0;"], "D"),
        eEx(["while (lo < hi)"], p(0, 10), ["while (lo <= hi)"], "s<lt>=<Esc>"),
        eEx(["return a + b;"], p(0, 7), ["return 0;"], "C0;<Esc>"),
      ],
      practice: { drill: "edit", kinds: ["delete-to-end", "change-operator"] },
    },
  ],
};
