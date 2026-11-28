import { ex, type ShellUnit } from "./shared";

export const U5_STRESS: ShellUnit = {
  id: "u5-stress",
  number: 5,
  title: "Stress test",
  lessons: [
    {
      id: "u5-gen",
      unitId: "u5-stress",
      title: "Gerador com seed e comparação",
      explanation:
        "Um gerador que recebe a seed na linha de comando (./gen $i) permite reproduzir qualquer contraexemplo exato. Use seq para gerar as seeds de 1 até N e encadeie os comandos com &&.",
      helpKeys: ["seq"],
      commands: ["seq 1 N", "./gen $i > in"],
      example: {
        fixture: "stress",
        steps: [
          { cmd: "seq 1 3", note: "Produz as seeds 1, 2 e 3." },
          { cmd: "./gen 7 > in && cat in", note: "Gera a entrada da seed 7 e mostra o caso." },
          {
            cmd: "./sol < in > out1 && ./brute < in > out2 && diff out1 out2",
            note: "Na seed 7 a solução diverge da força bruta.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute"],
          ["$ ls", "gen  sol  brute"],
          "Gere a entrada da seed 7 com ./gen salvando em in.",
          "./gen 7 > in",
        ),
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute"],
          ["$ ls", "gen  sol  brute"],
          "Imprima a sequência de inteiros de 1 até 10 com seq.",
          "seq 1 10",
        ),
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute", "in"],
          ["$ ./gen 7 > in"],
          "Rode ./sol em out1, ./brute em out2 usando in e compare com diff.",
          "./sol < in > out1 && ./brute < in > out2 && diff out1 out2",
          undefined,
          { allowSemicolon: true },
        ),
      ],
      practiceKinds: ["stress"],
    },
    {
      id: "u5-loop",
      unitId: "u5-stress",
      title: "Laço de stress com || break",
      explanation:
        "No laço for ou while, o || break interrompe a repetição assim que o diff devolve diferença, preservando exatamente o caso que falhou dentro de in. Depois é só inspecionar o contraexemplo com cat in.",
      helpKeys: ["for", "while"],
      commands: ["for i in $(seq 1 N); do ... || break; done", "while true; do ... || break; done"],
      example: {
        fixture: "stress",
        steps: [
          {
            cmd: "for i in $(seq 1 10); do ./gen $i > in && ./sol < in > out1 && ./brute < in > out2 && diff out1 out2 || break; done",
            note: "Para automaticamente no teste 7 onde sol difere de brute.",
          },
          { cmd: "cat in", note: "Exibe o contraexemplo mínimo que quebrou a solução." },
        ],
      },
      exercises: [
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute"],
          ["$ ls", "gen  sol  brute"],
          "Rode um laço for com $i de 1 a 10 gerando in com ./gen $i, rodando ./sol (out1) e ./brute (out2), parando no diff || break.",
          "for i in $(seq 1 10); do ./gen $i > in && ./sol < in > out1 && ./brute < in > out2 && diff out1 out2 || break; done",
          undefined,
          { allowSemicolon: true },
        ),
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute"],
          ["$ ls", "gen  sol  brute"],
          "Faça o mesmo laço for de 1 a 20 ignorando espaço no fim da linha no diff (-Z) e parando com || break.",
          "for i in $(seq 1 20); do ./gen $i > in && ./sol < in > out1 && ./brute < in > out2 && diff -Z out1 out2 || break; done",
          undefined,
          { allowSemicolon: true },
        ),
        ex(
          "~/contest/stress",
          ["gen", "sol", "brute"],
          ["$ ls", "gen  sol  brute"],
          "Escreva um laço while true gerando in com ./gen, rodando ./sol (out1) e ./brute (out2) e parando em diff out1 out2 || break.",
          "while true; do ./gen > in && ./sol < in > out1 && ./brute < in > out2 && diff out1 out2 || break; done",
          undefined,
          { allowSemicolon: true },
        ),
      ],
      unlocksKind: "stress",
      practiceKinds: ["stress"],
    },
  ],
};
