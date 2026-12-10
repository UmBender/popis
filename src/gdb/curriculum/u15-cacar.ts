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
      helpKeys: [],
      commands: ["break", "break <linha>"],
      example: {
        programId: "sum-loop",
        setup: [],
        steps: [
          { cmd: "break 8", note: "para no meio do laço" },
          { cmd: "run", note: "roda até a linha 8" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 7, ["Breakpoint 1, main () at sol.cpp:7"]),
          "Pare o programa na linha 9, no meio do trecho suspeito.",
          "break 9",
        ),
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 11, ["Breakpoint 1, main () at prefix.cpp:11"]),
          "Ponha um breakpoint na linha 11, na metade do trecho.",
          "break 11",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "O valor já estava errado na linha 7; pare na linha 8 para olhar o que veio depois.",
          "break 8",
        ),
      ],
      practiceKinds: ["break-linha"],
    },
    {
      id: "u15-vigia",
      unitId: "u15-cacar",
      title: "Quem estragou a variável? watch",
      explanation:
        "Se uma variável acaba com um valor errado, vigie-a: watch mostra a linha exata que a alterou, com o valor antigo e o novo.",
      helpKeys: [],
      commands: ["watch", "watch <expr>"],
      example: {
        programId: "sum-loop",
        setup: ["break 7", "run"],
        steps: [
          { cmd: "watch sum", note: "vigia sum" },
          { cmd: "continue", note: "para na primeira escrita" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 7, ["Breakpoint 1, main () at sol.cpp:7"]),
          "Descubra qual linha altera sum: vigie a variável.",
          "watch sum",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 7, ["Breakpoint 1, main () at twoptr.cpp:7"]),
          "best acaba com um valor errado: vigie best.",
          "watch best",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 4, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:4"]),
          "lo sai do intervalo esperado: vigie lo.",
          "watch lo",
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
      helpKeys: [],
      commands: ["bt", "backtrace"],
      example: {
        programId: "segfault-ptr",
        setup: ["run"],
        steps: [{ cmd: "bt", note: "mostra as chamadas até o crash" }],
      },
      exercises: [
        ex(
          "segfault-ptr",
          stopAt("segfault-ptr", 10, ["Program received signal SIGSEGV, Segmentation fault."], {
            breakpoints: [],
            signal: "SIGSEGV",
            frames: [
              { index: 0, func: "sum_nodes", file: "segv.cpp", line: 10, isUser: true },
              { index: 1, func: "solve", file: "segv.cpp", line: 19, isUser: true },
              { index: 2, func: "main", file: "segv.cpp", line: 22, isUser: true },
            ],
          }),
          "O programa travou: mostre a pilha de chamadas.",
          "bt",
        ),
        ex(
          "divzero-fpe",
          stopAt("divzero-fpe", 3, ["Program received signal SIGFPE, Arithmetic exception."], {
            breakpoints: [],
            signal: "SIGFPE",
            frames: [
              { index: 0, func: "ratio", file: "sigfpe.cpp", line: 3, isUser: true },
              { index: 1, func: "compute", file: "sigfpe.cpp", line: 7, isUser: true },
            ],
          }),
          "SIGFPE em ratio: mostre a cadeia de chamadas.",
          "bt",
        ),
        ex(
          "divzero-fpe",
          stopAt("divzero-fpe", 3, ["Program received signal SIGFPE, Arithmetic exception."], {
            breakpoints: [],
            signal: "SIGFPE",
            frames: [
              { index: 0, func: "ratio", file: "sigfpe.cpp", line: 3, isUser: true },
              { index: 1, func: "compute", file: "sigfpe.cpp", line: 7, isUser: true },
            ],
          }),
          "Escreva o comando por extenso: mostre a pilha do SIGFPE.",
          "backtrace",
        ),
      ],
      practiceKinds: ["pilha"],
    },
  ],
};
