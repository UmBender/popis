import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 4: Olhar
export const U4_OLHAR: GdbUnit = {
  id: "u4-olhar",
  number: 4,
  title: "Olhar",
  lessons: [
    {
      id: "u4-print",
      unitId: "u4-olhar",
      title: "Inspecionar valores com print",
      explanation:
        "print (ou p) avalia qualquer expressão C++ no frame atual e mostra o resultado (p sum, p a[i], p a.x - b.x). Cada valor fica salvo no histórico $1, $2, ...",
      helpKeys: ["print"],
      commands: ["print <expr>", "p <expr>"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run"],
        steps: [
          { cmd: "print i", note: "mostra o índice atual do laço" },
          { cmd: "print a[i]", note: "avalia o elemento do array" },
          { cmd: "next", note: "executa sum += a[i]" },
          { cmd: "print sum", note: "mostra o novo valor de sum" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Imprima o valor atual de sum.",
          "print sum",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Imprima o elemento a[i].",
          "print a[i]",
        ),
        ex(
          "struct-point",
          stopAt("struct-point", 8, ["Breakpoint 1, dist2 (...) at point.cpp:8"]),
          "Imprima o campo a.x.",
          "print a.x",
        ),
      ],
      practiceKinds: ["olhar"],
    },
    {
      id: "u4-display",
      unitId: "u4-olhar",
      title: "Acompanhar com display e undisplay",
      explanation:
        "display <expr> imprime a expressão automaticamente toda vez que o programa para, poupando print repetido em laços. undisplay N remove o item N da lista automática.",
      helpKeys: ["display", "undisplay"],
      commands: ["display <expr>", "undisplay <N>"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run"],
        steps: [
          { cmd: "display sum", note: "registra sum como display #1" },
          { cmd: "continue", note: "na próxima parada, sum aparece automaticamente" },
          { cmd: "undisplay 1", note: "remove o display #1" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Mostre sum automaticamente a cada parada.",
          "display sum",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8", "1: sum = 0"], {
            displays: [{ id: 1, expr: "sum" }],
          }),
          "Remova o display número 1.",
          "undisplay 1",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 8, ["Breakpoint 1, main () at twoptr.cpp:8"]),
          "Acompanhe cur automaticamente a cada parada.",
          "display cur",
        ),
      ],
      practiceKinds: ["olhar"],
    },
    {
      id: "u4-info-vars",
      unitId: "u4-olhar",
      title: "Ver variáveis com info locals e info args",
      explanation:
        "info locals lista todas as variáveis locais do frame atual de uma vez. info args mostra todos os parâmetros recebidos pela função selecionada.",
      helpKeys: ["info locals", "info args"],
      commands: ["info locals", "info args"],
      example: {
        programId: "binary-search",
        setup: ["break 6", "run"],
        steps: [
          { cmd: "info args", note: "mostra a, n e target recebidos por lower_idx" },
          { cmd: "info locals", note: "mostra lo, hi e mid do frame atual" },
        ],
      },
      exercises: [
        ex(
          "binary-search",
          stopAt("binary-search", 6, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"]),
          "Liste todas as variáveis locais de lower_idx.",
          "info locals",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 6, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"]),
          "Liste os parâmetros recebidos por lower_idx.",
          "info args",
        ),
        ex(
          "gcd-rec",
          stopAt("gcd-rec", 3, ["Breakpoint 1, gcd (a=48, b=18) at gcd.cpp:3"]),
          "Mostre os argumentos desta chamada de gcd.",
          "info args",
        ),
      ],
      practiceKinds: ["olhar"],
    },
    {
      id: "u4-list",
      unitId: "u4-olhar",
      title: "Ler o código com list",
      explanation:
        "list (ou l) exibe 10 linhas do código-fonte ao redor da linha atual, de um número (l 12) ou de uma função (l lower_idx). Ajuda a conferir números de linha sem sair do terminal do gdb.",
      helpKeys: ["list"],
      commands: ["list", "list <linha>", "list <função>"],
      example: {
        programId: "binary-search",
        steps: [
          { cmd: "list lower_idx", note: "mostra o código ao redor de lower_idx" },
          { cmd: "list 15", note: "mostra o código ao redor da linha 15" },
        ],
      },
      exercises: [
        ex(
          "binary-search",
          stopAt("binary-search", 6, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"]),
          "Mostre o código ao redor da linha atual.",
          "list",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 6, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"]),
          "Mostre o código da função lower_idx.",
          "list lower_idx",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Mostre o código ao redor da linha 10.",
          "list 10",
        ),
      ],
      practiceKinds: ["olhar"],
    },
  ],
};
