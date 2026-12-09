import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 8: Mudar o estado
export const U8_MUDAR: GdbUnit = {
  id: "u8-mudar",
  number: 8,
  title: "Mudar o estado",
  lessons: [
    {
      id: "u8-set-var",
      unitId: "u8-mudar",
      title: "Alterar variáveis com set var e print",
      explanation:
        "set var x = 10 (ou print x = 10) altera o valor de uma variável no meio da execução sem recompilar. Usar set var em vez de set puro evita conflito com opções internas do gdb.",
      helpKeys: ["set var"],
      commands: ["set var <v> = <expr>", "print <v> = <expr>"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run"],
        steps: [
          { cmd: "set var sum = 100", note: "muda sum para 100 em memória" },
          { cmd: "print sum", note: "confirma que sum agora vale 100" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Altere a variável sum para 100.",
          "set var sum = 100",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 6, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"]),
          "Troque o valor de lo para 2.",
          "set var lo = 2",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 8, ["Breakpoint 1, main () at twoptr.cpp:8"]),
          "Defina limit como 10.",
          "set var limit = 10",
        ),
      ],
      practiceKinds: ["mudar"],
    },
    {
      id: "u8-call",
      unitId: "u8-mudar",
      title: "Chamar funções com call",
      explanation:
        "call <função(args)> executa uma função do próprio programa durante a parada e exibe o retorno (quando não é void). Útil para testar hipóteses ou rodar funções auxiliares de depuração.",
      helpKeys: ["call"],
      commands: ["call <fn(...)>"],
      example: {
        programId: "gcd-rec",
        setup: ["break 12", "run"],
        steps: [
          { cmd: "call gcd(48, 18)", note: "executa gcd(48, 18) e mostra $1 = 6" },
          { cmd: "call lcm(12, 8)", note: "executa lcm(12, 8) e mostra $2 = 24" },
        ],
      },
      exercises: [
        ex(
          "gcd-rec",
          stopAt("gcd-rec", 12, ["Breakpoint 1, main () at gcd.cpp:12"]),
          "Chame gcd(48, 18) pelo gdb.",
          "call gcd(48, 18)",
        ),
        ex(
          "struct-point",
          stopAt("struct-point", 17, ["Breakpoint 1, main () at point.cpp:17"]),
          "Chame dist2(a, b) diretamente.",
          "call dist2(a, b)",
        ),
        ex(
          "gcd-rec",
          stopAt("gcd-rec", 12, ["Breakpoint 1, main () at gcd.cpp:12"]),
          "Chame lcm(12, 8) durante a parada.",
          "call lcm(12, 8)",
        ),
      ],
      practiceKinds: ["mudar"],
    },
  ],
};
