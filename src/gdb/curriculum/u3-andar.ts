import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 3: Andar
export const U3_ANDAR: GdbUnit = {
  id: "u3-andar",
  number: 3,
  title: "Andar",
  lessons: [
    {
      id: "u3-next-step",
      unitId: "u3-andar",
      title: "Avançar com next e entrar com step",
      explanation:
        "next (ou n) executa a linha inteira de uma vez, pulando por cima de chamadas de função. step (ou s) entra na função chamada para inspecioná-la linha a linha.",
      helpKeys: ["next", "step"],
      commands: ["next", "step"],
      example: {
        programId: "prefix-sum",
        setup: ["break 13", "run"],
        steps: [
          { cmd: "step", note: "entra em range_sum na linha 4" },
          { cmd: "next", note: "avança uma linha dentro de range_sum" },
        ],
      },
      exercises: [
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 13, ["Breakpoint 1, main () at prefix.cpp:13"]),
          "Execute a linha 13 pulando a chamada de range_sum.",
          "next",
        ),
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 13, ["Breakpoint 1, main () at prefix.cpp:13"]),
          "Entre na chamada da função range_sum.",
          "step",
        ),
        ex(
          "struct-point",
          stopAt("struct-point", 17, ["Breakpoint 1, main () at point.cpp:17"]),
          "Avance para a linha 18 sem entrar em dist2.",
          "next",
        ),
      ],
      practiceKinds: ["andar"],
    },
    {
      id: "u3-continue-finish",
      unitId: "u3-andar",
      title: "Seguir com continue e sair com finish",
      explanation:
        "continue (ou c) retoma a execução normal até o próximo breakpoint ou fim do programa. finish (ou fin) roda o resto da função atual e para logo ao voltar ao chamador, imprimindo o valor retornado.",
      helpKeys: ["continue", "finish"],
      commands: ["continue", "finish"],
      example: {
        programId: "binary-search",
        setup: ["break 5", "run", "delete 1"],
        steps: [
          { cmd: "finish", note: "termina lower_idx e mostra o valor retornado em main" },
          { cmd: "continue", note: "segue até o fim do programa" },
        ],
      },
      exercises: [
        ex(
          "binary-search",
          stopAt("binary-search", 5, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:5"], {
            frames: [
              { index: 0, func: "lower_idx", file: "bsearch.cpp", line: 5, isUser: true },
              { index: 1, func: "main", file: "bsearch.cpp", line: 16, isUser: true },
            ],
          }),
          "Execute até a função lower_idx retornar para main.",
          "finish",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Retome a execução até a próxima parada.",
          "continue",
        ),
        ex(
          "gcd-rec",
          stopAt("gcd-rec", 3, ["Breakpoint 1, gcd (a=18, b=12) at gcd.cpp:3"], {
            frames: [
              { index: 0, func: "gcd", file: "gcd.cpp", line: 3, isUser: true },
              { index: 1, func: "lcm", file: "gcd.cpp", line: 7, isUser: true },
            ],
          }),
          "Rode até a chamada atual de gcd retornar.",
          "finish",
        ),
      ],
      practiceKinds: ["andar"],
    },
    {
      id: "u3-until-advance",
      unitId: "u3-andar",
      title: "Saltar com until e advance",
      explanation:
        "until (ou u) sai do laço atual ou avança até uma linha adiante no mesmo frame. advance <alvo> corre até qualquer linha ou função sem criar breakpoint permanente, parando também se sair do frame atual.",
      helpKeys: ["until", "advance"],
      commands: ["until [linha]", "advance <alvo>"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run", "delete 1"],
        steps: [
          { cmd: "until 10", note: "termina o laço e para direto na linha 10" },
          { cmd: "advance 11", note: "avança até o return 0 na linha 11" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Saia do laço indo até a linha 10 com until.",
          "until 10",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Avance até a linha 10 usando advance.",
          "advance 10",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 8, ["Breakpoint 1, main () at twoptr.cpp:8"]),
          "Salte o laço até a linha 17 com until.",
          "until 17",
        ),
      ],
      practiceKinds: ["andar"],
    },
    {
      id: "u3-repeat",
      unitId: "u3-andar",
      title: "Contagens e repetir com Enter",
      explanation:
        "Comandos de passo aceitam contagem: next 3 avança 3 linhas e continue 4 pula 3 paradas e só para na 4ª. No gdb interativo, apertar Enter numa linha vazia repete o último comando.",
      helpKeys: [],
      commands: ["next <N>", "step <N>", "continue <N>", "Enter (repetir)"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run"],
        steps: [
          { cmd: "continue 3", note: "ignora 2 passagens e para na 3ª iteração (i = 3)" },
          { cmd: "print i", note: "confirma que i avançou 3 iterações" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Avance 3 linhas de uma vez usando contagem no next.",
          "next 3",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Continue parando somente na 4ª próxima passagem pelo breakpoint.",
          "continue 4",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Avance 2 passos entrando em chamadas com step.",
          "step 2",
        ),
      ],
      practiceKinds: ["andar"],
    },
  ],
};
