import { eEx, mEx, p, type Unit } from "./shared";

// Unit 1: Modos e h j k l (Movimento 1)
export const U1_MODES_HJKL: Unit = {
  id: "u1-modes-hjkl",
  number: 1,
  title: "Modos e h j k l",
  level: 1,
  lessons: [
    {
      id: "motion-hjkl",
      unitId: "u1-modes-hjkl",
      title: "Mover com h j k l",
      explanation:
        "No modo normal, h e l movem um caractere para a esquerda ou direita, enquanto j e k descem e sobem uma linha. Manter os dedos na fileira base evita tirar a mão do teclado para usar as setas.",
      helpKeys: ["h", "j", "k", "l"],
      commands: ["h", "j", "k", "l"],
      example: {
        kind: "motion",
        level: 1,
        lines: ["int n, m;", "cin >> n >> m;", "cout << n + m;"],
        start: p(0, 4),
        keys: "jllk",
        target: p(0, 6),
      },
      exercises: [
        mEx(1, ["int n, m;", "cin >> n >> m;"], p(0, 0), p(1, 2), "jll"),
        mEx(1, ["int a = 1;", "int b = 2;", "int c = 3;"], p(2, 4), p(0, 4), "kk"),
        mEx(1, ["ans = max(ans, x);", "cnt++;"], p(0, 6), p(1, 3), "jhh"),
      ],
      practice: { drill: "motion", level: 1 },
    },
    {
      id: "edit-modes",
      unitId: "u1-modes-hjkl",
      title: "Modo normal e inserção: i, a e Esc",
      explanation:
        "No Vim você navega no modo normal e digita texto no modo de inserção. i entra em inserção antes do cursor, a entra depois do cursor e Esc volta ao modo normal.",
      helpKeys: ["i", "a"],
      commands: ["i", "a", "<Esc>"],
      example: {
        kind: "edit",
        lines: ["int n;", "cin >> n"],
        start: p(1, 7),
        keys: "a;<Esc>",
        after: ["int n;", "cin >> n;"],
      },
      exercises: [
        eEx(["int x = 0"], p(0, 8), ["int x = 0;"], "a;<Esc>"),
        eEx(["vector<int> a(n);"], p(0, 0), ["// vector<int> a(n);"], "i// <Esc>"),
        eEx(["cout << ans"], p(0, 10), ["cout << ans;"], "a;<Esc>"),
      ],
      practice: { drill: "motion", level: 1 },
    },
  ],
};
