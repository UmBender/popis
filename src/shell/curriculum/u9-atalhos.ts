import { ex, type ShellUnit } from "./shared";

export const U9_ATALHOS: ShellUnit = {
  id: "u9-atalhos",
  number: 9,
  title: "Atalhos",
  lessons: [
    {
      id: "u9-shortcuts",
      unitId: "u9-atalhos",
      title: "Atalhos de histórico e linha no bash",
      explanation:
        "Ctrl-R busca qualquer comando antigo digitando só um trecho, seta para cima volta no histórico e Tab completa nomes de arquivos. Ctrl-A e Ctrl-E saltam para o início e o fim da linha, !! repete o último comando e !$ reutiliza o último argumento.",
      helpKeys: [],
      commands: ["Ctrl-R", "!!", "!$", "Ctrl-A / Ctrl-E", "Tab", "↑"],
      example: {
        fixture: "shortcuts",
        steps: [
          { cmd: "echo ok in1", note: "Primeiro comando deixa in1 como último argumento." },
          { cmd: "cat !$", note: "!$ expande para o último argumento (in1)." },
          { cmd: "time !!", note: "!! repete o comando anterior já medindo com time." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["a", "in1"],
          ["$ ./a < in1", "42"],
          "Repita o último comando medindo o tempo com time e !!.",
          "time !!",
        ),
        ex(
          "~/contest",
          ["a.cpp", "in1"],
          ["$ ls in1", "in1"],
          "Mostre o conteúdo do último argumento da linha anterior usando cat e !$.",
          "cat !$",
        ),
        ex(
          "~/contest",
          ["out1", "ans1"],
          ["$ ./a < in1 > out1"],
          "Compare o último argumento anterior com ans1 usando diff -Z e !$.",
          "diff -Z !$ ans1",
        ),
      ],
      practiceKinds: [],
    },
  ],
};
