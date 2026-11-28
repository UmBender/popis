import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 7: Vigias
export const U7_VIGIAS: GdbUnit = {
  id: "u7-vigias",
  number: 7,
  title: "Vigias",
  lessons: [
    {
      id: "u7-watch",
      unitId: "u7-vigias",
      title: "Vigiar escritas com watch",
      explanation:
        "watch <expr> para o programa no instante em que o valor da expressão muda, mostrando o valor antigo e o novo. É a ferramenta certa quando uma variável muda de valor e você não sabe qual linha a alterou.",
      helpKeys: ["watch"],
      commands: ["watch <expr>"],
      example: {
        programId: "two-pointers",
        setup: ["break 6", "run"],
        steps: [
          { cmd: "watch best", note: "cria hardware watchpoint em best" },
          { cmd: "continue", note: "para assim que best muda de 0 para 1" },
        ],
      },
      exercises: [
        ex(
          "two-pointers",
          stopAt("two-pointers", 6, ["Breakpoint 1, main () at twoptr.cpp:6"]),
          "Crie uma vigia que pare quando best mudar.",
          "watch best",
        ),
        ex(
          "sum-loop",
          stopAt("sum-loop", 6, ["Breakpoint 1, main () at sol.cpp:6"]),
          "Crie uma vigia de escrita sobre sum.",
          "watch sum",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 4, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:4"]),
          "Pare sempre que lo mudar de valor.",
          "watch lo",
        ),
      ],
      practiceKinds: ["vigia"],
    },
    {
      id: "u7-rw-watch",
      unitId: "u7-vigias",
      title: "Vigiar leituras e acessos com rwatch e awatch",
      explanation:
        "rwatch <expr> para quando a expressão é lida, e awatch <expr> para tanto em leituras quanto em escritas. Úteis para achar onde um valor é consultado ou corrompido.",
      helpKeys: ["rwatch", "awatch"],
      commands: ["rwatch <expr>", "awatch <expr>"],
      example: {
        programId: "two-pointers",
        setup: ["break 6", "run"],
        steps: [
          { cmd: "rwatch limit", note: "vigia leituras de limit" },
          { cmd: "awatch cur", note: "vigia qualquer leitura ou escrita em cur" },
          { cmd: "info breakpoints", note: "mostra os tipos read watchpoint e acc watchpoint" },
        ],
      },
      exercises: [
        ex(
          "two-pointers",
          stopAt("two-pointers", 6, ["Breakpoint 1, main () at twoptr.cpp:6"]),
          "Crie uma vigia de leitura sobre limit.",
          "rwatch limit",
        ),
        ex(
          "two-pointers",
          stopAt("two-pointers", 6, ["Breakpoint 1, main () at twoptr.cpp:6"]),
          "Crie uma vigia de acesso (leitura ou escrita) sobre cur.",
          "awatch cur",
        ),
        ex(
          "binary-search",
          stopAt("binary-search", 4, ["Breakpoint 1, lower_idx (...) at bsearch.cpp:4"]),
          "Crie uma vigia de leitura sobre target.",
          "rwatch target",
        ),
      ],
      practiceKinds: ["vigia"],
    },
    {
      id: "u7-watch-loc",
      unitId: "u7-vigias",
      title: "Vigiar endereço com watch -l",
      explanation:
        "watch -l <expr> (ou watch -location) avalia o endereço da expressão agora e vigia aquela posição fixa de memória. Assim a vigia continua valendo mesmo se o ponteiro cur andar para outro nó ou sair de escopo.",
      helpKeys: ["watch -l"],
      commands: ["watch -l <expr>", "watch -location <expr>"],
      example: {
        programId: "linked-list",
        setup: ["break 16", "run"],
        steps: [
          { cmd: "watch -l cur->val", note: "vigia o endereço do campo val do nó atual" },
          { cmd: "continue", note: "para dentro de bump() quando p->val muda de 10 para 20" },
        ],
      },
      exercises: [
        ex(
          "linked-list",
          stopAt("linked-list", 16, ["Breakpoint 1, main () at list.cpp:16"]),
          "Vigie o endereço de memória de cur->val com -l.",
          "watch -l cur->val",
        ),
        ex(
          "linked-list",
          stopAt("linked-list", 7, ["Breakpoint 1, bump (p=ADDR) at list.cpp:7"]),
          "Vigie diretamente o endereço de p->val.",
          "watch -l p->val",
        ),
        ex(
          "linked-list",
          stopAt("linked-list", 16, ["Breakpoint 1, main () at list.cpp:16"]),
          "Vigie o endereço de n2.val usando watch -l.",
          "watch -l n2.val",
        ),
      ],
      practiceKinds: ["vigia"],
    },
  ],
};
