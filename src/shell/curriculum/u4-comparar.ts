import { ex, type ShellUnit } from "./shared";

export const U4_COMPARAR: ShellUnit = {
  id: "u4-comparar",
  number: 4,
  title: "Comparar",
  lessons: [
    {
      id: "u4-diff",
      unitId: "u4-comparar",
      title: "Comparar saídas com diff e cmp",
      explanation:
        "diff mostra exatamente quais linhas diferem entre sua saída e o gabarito. Use -Z para ignorar apenas espaços no fim da linha, -w para ignorar qualquer espaço em branco e cmp -s quando só quiser saber pelo código de saída se os arquivos são idênticos.",
      helpKeys: ["diff", "cmp"],
      commands: ["diff out1 ans1", "diff -Z", "diff -w", "cmp -s"],
      example: {
        fixture: "compare",
        steps: [
          { cmd: "diff out1 ans1", note: "Detecta inclusive espaço sobrando no fim da linha." },
          { cmd: "diff -Z out1 ans1", note: "-Z ignora espaço no fim da linha e retorna 0." },
          { cmd: "cmp -s out1 out1", note: "Retorna 0 silenciosamente quando são idênticos." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["out1", "ans1"],
          ["$ ls", "out1  ans1"],
          "Compare out1 e ans1 ignorando espaços no fim da linha.",
          "diff -Z out1 ans1",
        ),
        ex(
          "~/contest",
          ["out1", "ans1"],
          ["$ ls", "out1  ans1"],
          "Compare out1 e ans1 ignorando todos os espaços em branco.",
          "diff -w out1 ans1",
        ),
        ex(
          "~/contest",
          ["out1", "ans1"],
          ["$ ls", "out1  ans1"],
          "Verifique silenciosamente byte a byte se out1 e ans1 são iguais com cmp.",
          "cmp -s out1 ans1",
        ),
      ],
      practiceKinds: ["comparar"],
    },
    {
      id: "u4-procsub",
      unitId: "u4-comparar",
      title: "Substituição de processo com <(...)",
      explanation:
        "A substituição de processo <(...) entrega a saída de um comando ao diff como se fosse um arquivo temporário. Assim você compara ./sol e ./brute numa única linha sem sujar a pasta com arquivos intermediários.",
      helpKeys: [],
      commands: ["diff <(./sol < in1) <(./brute < in1)"],
      example: {
        fixture: "compare",
        steps: [
          {
            cmd: "diff <(./sol < in1) <(./brute < in1)",
            note: "Roda os dois binários e compara as saídas na hora.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["sol", "brute", "in1"],
          ["$ ls", "sol  brute  in1"],
          "Compare diretamente ./sol e ./brute em in1 usando substituição de processo.",
          "diff <(./sol < in1) <(./brute < in1)",
        ),
        ex(
          "~/contest",
          ["sol", "brute", "in2"],
          ["$ ls", "sol  brute  in2"],
          "Compare ./sol e ./brute em in2 ignorando espaços no fim da linha com <(...).",
          "diff -Z <(./sol < in2) <(./brute < in2)",
        ),
        ex(
          "~/contest",
          ["a", "b", "in1"],
          ["$ ls", "a  b  in1"],
          "Compare ./a e ./b em in1 sem arquivos temporários.",
          "diff <(./a < in1) <(./b < in1)",
        ),
      ],
      unlocksKind: "comparar",
      practiceKinds: ["comparar"],
    },
  ],
};
