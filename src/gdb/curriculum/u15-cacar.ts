import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 15: Caçar o bug
export const U15_CACAR: GdbUnit = {
  id: "u15-cacar",
  number: 15,
  title: "Caçar o bug",
  lessons: [
    {
      id: "u15-bissecao",
      unitId: "u15-cacar",
      title: "Bissecção com breakpoints",
      explanation:
        "Quando você não sabe onde o programa erra, ponha um break no meio do caminho e olhe os valores. Se já estão errados, o bug está antes; se ainda estão certos, está depois. Repita no trecho que sobrou.",
      helpKeys: ["break"],
      commands: ["break <linha>"],
      example: {
        programId: "sum-loop",
        setup: [],
        steps: [
          { cmd: "break 7", note: "para no meio do laço" },
          { cmd: "run", note: "roda até a linha 7" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Pare o programa na linha 8, no meio do trecho suspeito.",
          "break 8",
        ),
      ],
      practiceKinds: ["breakpoint"],
    },
    {
      id: "u15-vigia",
      unitId: "u15-cacar",
      title: "Quem estragou a variável? watch",
      explanation:
        "Se uma variável acaba com um valor errado, vigie-a: watch mostra a linha exata que a alterou, com o valor antigo e o novo.",
      helpKeys: ["watch"],
      commands: ["watch <expr>"],
      example: {
        programId: "sum-loop",
        setup: ["break 6", "run"],
        steps: [
          { cmd: "watch sum", note: "vigia sum" },
          { cmd: "continue", note: "para na primeira escrita" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Descubra qual linha altera sum: vigie a variável.",
          "watch sum",
        ),
      ],
      practiceKinds: ["vigia"],
    },
    {
      id: "u15-crash",
      unitId: "u15-cacar",
      title: "Ler a pilha no crash: bt",
      explanation:
        "Quando o programa recebe um sinal, bt mostra a cadeia de chamadas até o ponto do erro. O frame #0 é onde ele caiu; os de baixo dizem quem o chamou.",
      helpKeys: ["backtrace"],
      commands: ["bt"],
      example: {
        programId: "segfault-ptr",
        setup: ["run"],
        steps: [{ cmd: "bt", note: "mostra as chamadas até o crash" }],
      },
      exercises: [
        ex(
          "segfault-ptr",
          stopAt("segfault-ptr", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "O programa travou: mostre a pilha de chamadas.",
          "bt",
        ),
      ],
      practiceKinds: ["pilha"],
    },
  ],
};
