import { mEx, p, type Unit } from "./shared";

// Unit 4: Achar na linha (Movimento 4)
export const U4_FIND: Unit = {
  id: "u4-find",
  number: 4,
  title: "Achar na linha",
  level: 4,
  lessons: [
    {
      id: "motion-find",
      unitId: "u4-find",
      title: "Buscar caractere na linha: f, F, t e T",
      explanation:
        "f{c} salta para o próximo caractere {c} na linha e t{c} para logo antes dele; F{c} e T{c} fazem o mesmo para trás. Muito rápido para chegar em vírgulas, parênteses ou colchetes.",
      helpKeys: ["f{c}", "F{c}", "t{c}", "T{c}"],
      commands: ["f{c}", "F{c}", "t{c}", "T{c}"],
      example: {
        kind: "motion",
        level: 4,
        lines: ["if (a[mid] >= x) hi = mid - 1;"],
        start: p(0, 0),
        keys: "f[t]",
        target: p(0, 8),
      },
      exercises: [
        mEx(4, ["sort(v.begin(), v.end());"], p(0, 0), p(0, 14), "f,"),
        mEx(4, ["for (int i = 0; i < n; i++)"], p(0, 0), p(0, 13), "t;"),
        mEx(4, ["ans = min(ans, dist[v]);"], p(0, 22), p(0, 10), "Fa"),
      ],
      practice: { drill: "motion", level: 4 },
    },
    {
      id: "motion-repeat-find",
      unitId: "u4-find",
      title: "Repetir busca na linha: ; e ,",
      explanation:
        "; repete o último f, F, t ou T na mesma direção e , repete na direção contrária. Serve para pular vários argumentos separados por vírgula sem redigitar o caractere.",
      helpKeys: [";", ","],
      commands: [";", ","],
      example: {
        kind: "motion",
        level: 4,
        lines: ["int a = 1, b = 2, c = 3;"],
        start: p(0, 0),
        keys: "f,;,",
        target: p(0, 9),
      },
      exercises: [
        mEx(4, ["int a = 1, b = 2, c = 3;"], p(0, 0), p(0, 16), "f,;"),
        mEx(4, ["for (int i = 0; i < n; i++)"], p(0, 0), p(0, 21), "f;;"),
        mEx(4, ["cin >> a >> b >> c;"], p(0, 0), p(0, 4), "f>;,"),
      ],
      practice: { drill: "motion", level: 4 },
    },
  ],
};
