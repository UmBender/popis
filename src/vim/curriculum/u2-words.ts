import { mEx, p, type Unit } from "./shared";

// Unit 2: Palavras (Movimento 2)
export const U2_WORDS: Unit = {
  id: "u2-words",
  number: 2,
  title: "Palavras",
  level: 2,
  lessons: [
    {
      id: "motion-wbe",
      unitId: "u2-words",
      title: "Saltar palavras: w, b e e",
      explanation:
        "w avança ao início da próxima palavra, b volta ao início da anterior e e vai ao fim da palavra. Pontuação conta como palavra separada, útil para pular operadores em C++.",
      helpKeys: ["w", "b", "e"],
      commands: ["w", "b", "e"],
      example: {
        kind: "motion",
        level: 2,
        lines: ["int mid = (lo + hi) / 2;"],
        start: p(0, 0),
        keys: "wwe",
        target: p(0, 10),
      },
      exercises: [
        mEx(2, ["int lo = 0, hi = n;"], p(0, 0), p(0, 7), "ww"),
        mEx(2, ["int mid = lo + hi;"], p(0, 13), p(0, 4), "bbb"),
        mEx(2, ["long long ans = 0;"], p(0, 0), p(0, 8), "we"),
      ],
      practice: { drill: "motion", level: 2 },
    },
    {
      id: "motion-WBE",
      unitId: "u2-words",
      title: "PALAVRAS separadas por espaço: W, B e E",
      explanation:
        "W, B e E funcionam como w, b e e, mas ignoram pontuação e só param em espaços. Assim você pula expressões inteiras como a[mid] ou v.begin() num único salto.",
      helpKeys: ["W", "B", "E"],
      commands: ["W", "B", "E"],
      example: {
        kind: "motion",
        level: 2,
        lines: ["if (a[mid] >= x) hi = mid - 1;"],
        start: p(0, 4),
        keys: "WWE",
        target: p(0, 15),
      },
      exercises: [
        mEx(2, ["sort(v.begin(), v.end());"], p(0, 0), p(0, 16), "W"),
        mEx(2, ["dist[v] = dist[u] + 1;"], p(0, 20), p(0, 10), "BB"),
        mEx(2, ["pre[i+1] = pre[i] + a[i];"], p(0, 0), p(0, 7), "E"),
      ],
      practice: { drill: "motion", level: 2 },
    },
    {
      id: "motion-ge",
      unitId: "u2-words",
      title: "Voltar ao fim da palavra anterior: ge",
      explanation:
        "ge volta o cursor para o último caractere da palavra anterior. É o par inverso de e quando você passou um pouco do ponto onde queria parar.",
      helpKeys: ["ge"],
      commands: ["ge"],
      example: {
        kind: "motion",
        level: 2,
        lines: ["int ans = max(a, b);"],
        start: p(0, 10),
        keys: "gege",
        target: p(0, 6),
      },
      exercises: [
        mEx(2, ["int sum = 0;"], p(0, 8), p(0, 6), "ge"),
        mEx(2, ["long long res = 1;"], p(0, 10), p(0, 8), "ge"),
        mEx(2, ["int lo = 0, hi = n;"], p(0, 12), p(0, 9), "gege"),
      ],
      practice: { drill: "motion", level: 2 },
    },
  ],
};
