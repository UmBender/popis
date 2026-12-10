import { emptyStop, ex, stopAt, type GdbUnit } from "./shared";

// Unit 6: Condições
export const U6_CONDICOES: GdbUnit = {
  id: "u6-condicoes",
  number: 6,
  title: "Condições",
  lessons: [
    {
      id: "u6-break-if",
      unitId: "u6-condicoes",
      title: "Parada condicional com break … if",
      explanation:
        "break <alvo> if <condição> só pausa quando a expressão C++ for verdadeira, evitando dezenas de continue manuais dentro de um laço. Cuidado para usar == (comparação) e nunca = (atribuição).",
      helpKeys: ["break if"],
      commands: ["break <alvo> if <cond>"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "break 8 if i == 4", note: "cria parada na linha 8 apenas quando i == 4" },
          { cmd: "run", note: "pula direto para a iteração i == 4" },
          { cmd: "print i", note: "confirma i == 4" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          emptyStop(["Reading symbols from ./sol..."]),
          "Pare na linha 8 só quando i == 4.",
          "break 8 if i == 4",
        ),
        ex(
          "dfs-tree",
          emptyStop(["Reading symbols from ./dfs..."]),
          "Pare na função dfs só quando u == 5.",
          "break dfs if u == 5",
        ),
        ex(
          "two-pointers",
          emptyStop(["Reading symbols from ./twoptr..."]),
          "Pare na linha 8 só quando cur > 5.",
          "break 8 if cur > 5",
        ),
      ],
      practiceKinds: ["break-cond"],
    },
    {
      id: "u6-condition",
      unitId: "u6-condicoes",
      title: "Trocar condição com condition",
      explanation:
        "condition <N> <cond> adiciona ou substitui a condição de um breakpoint que já existe, sem precisar apagá-lo e recriá-lo. O número N vem de info breakpoints.",
      helpKeys: ["condition"],
      commands: ["condition <N> <cond>"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "break 8", note: "cria breakpoint 1 sem condição" },
          { cmd: "condition 1 i == 3", note: "anexa a condição i == 3 ao breakpoint 1" },
          { cmd: "run", note: "para já na iteração i == 3" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1 at ADDR: file sol.cpp, line 8."]),
          "Configure o breakpoint 1 para parar só quando i == 3.",
          "condition 1 i == 3",
        ),
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 11, ["Breakpoint 2 at ADDR: file prefix.cpp, line 11."], {
            breakpoints: [
              { id: 1, line: 10, enabled: true },
              { id: 2, line: 11, enabled: true },
            ],
          }),
          "Configure o breakpoint 2 para parar só quando i == 4.",
          "condition 2 i == 4",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 8, ["Breakpoint 1 at ADDR: file twoptr.cpp, line 8."]),
          "Faça o breakpoint 1 disparar apenas quando cur > 6.",
          "condition 1 cur > 6",
        ),
      ],
      practiceKinds: ["condition"],
    },
    {
      id: "u6-ignore",
      unitId: "u6-condicoes",
      title: "Pular passagens com ignore",
      explanation:
        "ignore <N> <cont> faz o breakpoint N não parar nas próximas cont passagens. É mais rápido do que uma condição quando você só quer pular as primeiras iterações.",
      helpKeys: ["ignore"],
      commands: ["ignore <N> <cont>"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "break 8", note: "cria breakpoint 1 dentro do laço" },
          { cmd: "ignore 1 3", note: "ignora as 3 primeiras passagens (i = 0, 1, 2)" },
          { cmd: "run", note: "para na 4ª passagem (i = 3)" },
          { cmd: "print i", note: "confirma i = 3" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1 at ADDR: file sol.cpp, line 8."]),
          "Ignore as próximas 3 passagens do breakpoint 1.",
          "ignore 1 3",
        ),
        ex(
          "dp-subset",
          stopAt("dp-subset", 8, ["Breakpoint 2 at ADDR: file dp.cpp, line 8."], {
            breakpoints: [
              { id: 1, line: 6, enabled: true },
              { id: 2, line: 8, enabled: true },
            ],
          }),
          "Ignore as próximas 5 passagens do breakpoint 2.",
          "ignore 2 5",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1 at ADDR: file sol.cpp, line 8."]),
          "Zere a contagem de ignore do breakpoint 1 (ignore 1 0).",
          "ignore 1 0",
        ),
      ],
      practiceKinds: ["ignore"],
    },
  ],
};
