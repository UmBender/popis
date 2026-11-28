import { mEx, p, type Unit } from "./shared";

// Unit 3: Linha (Movimento 3)
export const U3_LINE: Unit = {
  id: "u3-line",
  number: 3,
  title: "Linha",
  level: 3,
  lessons: [
    {
      id: "motion-line",
      unitId: "u3-line",
      title: "Início e fim da linha: 0, ^ e $",
      explanation:
        "0 vai à coluna 0, ^ vai ao primeiro caractere que não é espaço (depois do recuo) e $ vai ao último caractere da linha. Em código indentado, ^ e $ levam direto ao começo e ao fim do comando.",
      helpKeys: ["0", "^", "$"],
      commands: ["0", "^", "$"],
      example: {
        kind: "motion",
        level: 3,
        lines: ["    ans = max(ans, x);"],
        start: p(0, 10),
        keys: "^$0",
        target: p(0, 0),
      },
      exercises: [
        mEx(3, ["    int mid = (lo + hi) / 2;"], p(0, 15), p(0, 4), "^"),
        mEx(3, ["    int mid = (lo + hi) / 2;"], p(0, 4), p(0, 27), "$"),
        mEx(3, ["    cout << ans << endl;"], p(0, 12), p(0, 0), "0"),
      ],
      practice: { drill: "motion", level: 3 },
    },
  ],
};
