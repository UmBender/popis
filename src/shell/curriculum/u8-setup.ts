import { ex, type ShellUnit } from "./shared";

export const U8_SETUP: ShellUnit = {
  id: "u8-setup",
  number: 8,
  title: "Setup da prova",
  lessons: [
    {
      id: "u8-bashrc",
      unitId: "u8-setup",
      title: "Atalhos e funções no ~/.bashrc",
      explanation:
        "Nos primeiros minutos da prova, guardar funções curtas no ~/.bashrc economiza centenas de teclas: c compila com flags do juiz, cs liga sanitizers, gen compila o gerador, rr roda todos os testes e chk faz o stress test. Depois de editar, rode source ~/.bashrc para ativar no terminal atual.",
      note: "Exemplo de funções c, cs, gen, rr e chk escrito para o popis (inspirado no .bashrc do GEMPRO Notebook).",
      helpKeys: ["alias", "source"],
      commands: [
        "alias c='g++ -O2 -std=gnu++20 -Wall -Wextra'",
        `c() { g++ -O2 -std=gnu++20 "$1.cpp" -o "$1"; }`,
        "source ~/.bashrc",
      ],
      example: {
        fixture: "setup",
        steps: [
          {
            cmd: "cat ~/.bashrc",
            note: "Funções c, cs, gen, rr e chk (inspirado no .bashrc do GEMPRO Notebook).",
          },
          { cmd: "source ~/.bashrc", note: "Carrega as funções na sessão atual do bash." },
          { cmd: "c a && ./a < in1", note: "Usa a função c para compilar e testar a.cpp." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a.cpp", ".bashrc"],
          ["$ ls -a", ".bashrc  a.cpp"],
          "Crie o alias c para g++ -O2 -std=gnu++20 -Wall -Wextra.",
          "alias c='g++ -O2 -std=gnu++20 -Wall -Wextra'",
        ),
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls", "a.cpp  in1"],
          'Defina a função c que compila "$1.cpp" para "$1" com g++ -O2 -std=gnu++20.',
          `c() { g++ -O2 -std=gnu++20 "$1.cpp" -o "$1"; }`,
        ),
        ex(
          "~/contest",
          ["a.cpp"],
          ["$ vim ~/.bashrc"],
          "Recarregue ~/.bashrc no terminal atual.",
          "source ~/.bashrc",
        ),
      ],
      unlocksKind: "setup",
      practiceKinds: ["setup"],
    },
  ],
};
