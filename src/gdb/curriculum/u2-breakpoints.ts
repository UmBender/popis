import { emptyStop, ex, stopAt, type GdbUnit } from "./shared";

// Unit 2: Pontos de parada
export const U2_BREAKPOINTS: GdbUnit = {
  id: "u2-breakpoints",
  number: 2,
  title: "Pontos de parada",
  lessons: [
    {
      id: "u2-break",
      unitId: "u2-breakpoints",
      title: "Parar com break",
      explanation:
        "break (ou b) cria um ponto de parada permanente em uma linha (b 7), em uma função (b range_sum) ou em arquivo:linha (b sol.cpp:7). Quando o programa chega ali, o gdb pausa antes de executar aquela linha.",
      helpKeys: ["break"],
      commands: ["break <linha>", "break <função>", "break <arquivo:linha>"],
      example: {
        programId: "prefix-sum",
        steps: [
          { cmd: "break 11", note: "marca parada na linha 11 de prefix.cpp" },
          { cmd: "break range_sum", note: "marca parada na entrada da função range_sum" },
          { cmd: "run", note: "executa até o primeiro breakpoint (linha 11)" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          emptyStop(["Reading symbols from ./sol..."]),
          "Crie um breakpoint na linha 8.",
          "break 8",
        ),
        ex(
          "prefix-sum",
          emptyStop(["Reading symbols from ./prefix..."]),
          "Crie um breakpoint na função range_sum.",
          "break range_sum",
        ),
        ex(
          "binary-search",
          emptyStop(["Reading symbols from ./bsearch..."]),
          "Crie um breakpoint na linha 6 de bsearch.cpp.",
          "break bsearch.cpp:6",
        ),
      ],
      practiceKinds: ["break-linha", "break-funcao"],
    },
    {
      id: "u2-tbreak",
      unitId: "u2-breakpoints",
      title: "Parada única com tbreak",
      explanation:
        "tbreak (ou tb) cria um ponto de parada temporário que se apaga sozinho assim que é atingido. É ideal para pular até uma linha uma única vez sem precisar limpar breakpoints depois.",
      helpKeys: ["tbreak"],
      commands: ["tbreak <linha>", "tbreak <função>"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "tbreak 8", note: "cria breakpoint temporário (Disp = del)" },
          { cmd: "run", note: "para uma vez na linha 8 e remove o breakpoint" },
          { cmd: "info breakpoints", note: "não resta nenhum breakpoint ativo" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          emptyStop(["Reading symbols from ./sol..."]),
          "Crie um breakpoint temporário na linha 8.",
          "tbreak 8",
        ),
        ex(
          "gcd-rec",
          emptyStop(["Reading symbols from ./gcd..."]),
          "Crie um breakpoint temporário na função lcm.",
          "tbreak lcm",
        ),
        ex(
          "two-pointers",
          emptyStop(["Reading symbols from ./twoptr..."]),
          "Crie um breakpoint temporário na linha 13.",
          "tbreak 13",
        ),
      ],
      practiceKinds: ["tbreak"],
    },
    {
      id: "u2-info-bp",
      unitId: "u2-breakpoints",
      title: "Listar paradas com info breakpoints",
      explanation:
        "info breakpoints (ou i b) lista todos os breakpoints e watchpoints com seus números, estado (y/n), condições e quantidade de acertos. Você precisa desses números para editar ou apagar pontos específicos.",
      helpKeys: ["info breakpoints"],
      commands: ["info breakpoints", "i b"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "break 7", note: "cria breakpoint 1" },
          { cmd: "break 10", note: "cria breakpoint 2" },
          { cmd: "info breakpoints", note: "mostra tabela com os dois pontos e seus IDs" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 7, ["Breakpoint 1, main () at sol.cpp:7"]),
          "Liste todos os pontos de parada criados.",
          "info breakpoints",
        ),
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 11, ["Breakpoint 1, main () at prefix.cpp:11"]),
          "Consulte o número e o estado dos breakpoints atuais.",
          "info breakpoints",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 8, ["Breakpoint 1, main () at twoptr.cpp:8"]),
          "Exiba a tabela de breakpoints usando o comando completo ou i b.",
          "info breakpoints",
        ),
      ],
      practiceKinds: ["gerir"],
    },
    {
      id: "u2-manage-bp",
      unitId: "u2-breakpoints",
      title: "Gerir com delete, disable e enable",
      explanation:
        "delete N (ou d N) remove o breakpoint N para sempre; sem número, apaga todos. disable N pausa o breakpoint N sem perdê-lo, e enable N volta a ativá-lo.",
      helpKeys: ["delete", "disable", "enable"],
      commands: ["delete <N>", "disable <N>", "enable <N>"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "break 10"],
        steps: [
          { cmd: "disable 1", note: "desativa o breakpoint 1 (Enb = n)" },
          { cmd: "enable 1", note: "reativa o breakpoint 1 (Enb = y)" },
          { cmd: "delete 2", note: "remove definitivamente o breakpoint 2" },
          { cmd: "info breakpoints", note: "confirma que restou apenas o breakpoint 1 ativo" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"], {
            breakpoints: [
              { id: 1, line: 8, enabled: true },
              { id: 2, line: 10, enabled: true },
            ],
          }),
          "Desative o breakpoint 1 sem apagá-lo.",
          "disable 1",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"], {
            breakpoints: [
              { id: 1, line: 8, enabled: true },
              { id: 2, line: 10, enabled: false },
            ],
          }),
          "Reative o breakpoint 2 que está desativado.",
          "enable 2",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"], {
            breakpoints: [
              { id: 1, line: 8, enabled: true },
              { id: 2, line: 10, enabled: true },
            ],
          }),
          "Apague apenas o breakpoint 2.",
          "delete 2",
        ),
      ],
      practiceKinds: ["gerir"],
    },
  ],
};
