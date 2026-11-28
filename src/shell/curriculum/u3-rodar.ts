import { ex, type ShellUnit } from "./shared";

export const U3_RODAR: ShellUnit = {
  id: "u3-rodar",
  number: 3,
  title: "Rodar",
  lessons: [
    {
      id: "u3-redir",
      unitId: "u3-rodar",
      title: "Redirecionar entrada, saída, erro e tee",
      explanation:
        "< alimenta a entrada padrão a partir de um arquivo, > grava a saída padrão (>> acrescenta) e 2> captura apenas o stderr onde ficam seus cerr de depuração. Com | tee arquivo você vê a saída no terminal e ainda a salva para comparar depois.",
      helpKeys: ["tee"],
      commands: ["< in", "> out", "2> err", "| tee out"],
      example: {
        fixture: "run",
        steps: [
          { cmd: "./a < in1 > out1", note: "Lê in1 e grava a resposta em out1." },
          { cmd: "./a < in1 2> err.log", note: "Separa mensagens de cerr para err.log." },
          { cmd: "./a < in1 | tee out1", note: "Mostra na tela e grava out1 ao mesmo tempo." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ls", "a  in1"],
          "Rode ./a lendo a entrada de in1 e salvando a saída em out1.",
          "./a < in1 > out1",
        ),
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ls", "a  in1"],
          "Rode ./a lendo de in1 e redirecionando apenas o stderr para err.log.",
          "./a < in1 2> err.log",
        ),
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ls", "a  in1"],
          "Rode ./a com in1 exibindo na tela e salvando em out1 com tee.",
          "./a < in1 | tee out1",
        ),
      ],
      practiceKinds: ["rodar"],
    },
    {
      id: "u3-time",
      unitId: "u3-rodar",
      title: "Medir e limitar tempo com time e timeout",
      explanation:
        "time mostra quanto tempo real e de CPU sua solução levou num caso grande. timeout N encerra o executável automaticamente se ele passar de N segundos, evitando que um laço infinito trave seu teste.",
      helpKeys: ["time", "timeout"],
      commands: ["time ./a < in1", "timeout 2 ./a < in1"],
      example: {
        fixture: "run",
        steps: [
          { cmd: "time ./a < in1", note: "Imprime o tempo real, de usuário e de sistema." },
          {
            cmd: "timeout 2 ./a < in1",
            note: "Aborta com código 124 se o programa passar de 2 s.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ls", "a  in1"],
          "Meça o tempo de execução de ./a lendo in1.",
          "time ./a < in1",
        ),
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ls", "a  in1"],
          "Rode ./a com in1 limitando o tempo a 2 segundos.",
          "timeout 2 ./a < in1",
        ),
        ex(
          "~/contest",
          ["sol", "in2"],
          ["$ ls", "sol  in2"],
          "Rode ./sol com in2 limitando o tempo a 3 segundos.",
          "timeout 3 ./sol < in2",
        ),
      ],
      unlocksKind: "rodar",
      practiceKinds: ["rodar"],
    },
  ],
};
