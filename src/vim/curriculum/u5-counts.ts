import { mEx, p, SNIP_BS, type Unit } from "./shared";

// Unit 5: Contagens (Movimento 5)
export const U5_COUNTS: Unit = {
  id: "u5-counts",
  number: 5,
  title: "Contagens",
  level: 5,
  lessons: [
    {
      id: "motion-counts",
      unitId: "u5-counts",
      title: "Repetir movimentos com contagem: 3w, 2f(",
      explanation:
        "Um número antes de qualquer movimento o repete aquela quantidade de vezes, como 3w ou 2f,. Em vez de apertar j quatro vezes, 4j desce direto em duas teclas.",
      helpKeys: ["{n}"],
      commands: ["3w", "2f,", "4j"],
      example: {
        kind: "motion",
        level: 5,
        lines: SNIP_BS,
        start: p(0, 0),
        keys: "3j2w",
        target: p(3, 7),
      },
      exercises: [
        mEx(5, SNIP_BS, p(0, 0), p(3, 0), "3j"),
        mEx(5, ["int a = 1, b = 2, c = 3;"], p(0, 0), p(0, 16), "2f,"),
        mEx(5, ["int lo = 0, hi = n - 1;"], p(0, 0), p(0, 9), "3w"),
      ],
      practice: { drill: "motion", level: 5 },
    },
  ],
};
