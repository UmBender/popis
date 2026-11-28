import { ex, type ShellUnit } from "./shared";

export const U7_TEXTO: ShellUnit = {
  id: "u7-texto",
  number: 7,
  title: "Texto",
  lessons: [
    {
      id: "u7-slice",
      unitId: "u7-texto",
      title: "Cortar e contar linhas com head, tail e wc",
      explanation:
        "Quando uma saída tem milhares de linhas, head -n N mostra só o começo e tail -n N mostra o final sem inundar o terminal. wc -l conta quantas linhas existem para conferir rapidamente o tamanho da resposta.",
      helpKeys: ["head", "tail", "wc"],
      commands: ["head -n N", "tail -n N", "wc -l"],
      example: {
        fixture: "text",
        steps: [
          { cmd: "head -n 3 out1", note: "Inspeciona apenas as 3 primeiras linhas." },
          { cmd: "tail -n 2 out1", note: "Confere as 2 últimas linhas do arquivo." },
          { cmd: "wc -l out1", note: "Conta o total de linhas da saída." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["out1", "log.txt"],
          ["$ ls", "out1  log.txt"],
          "Mostre as primeiras 10 linhas de out1.",
          "head -n 10 out1",
        ),
        ex(
          "~/contest",
          ["out1", "log.txt"],
          ["$ ls", "out1  log.txt"],
          "Mostre as últimas 5 linhas de log.txt.",
          "tail -n 5 log.txt",
        ),
        ex(
          "~/contest",
          ["out1", "log.txt"],
          ["$ ls", "out1  log.txt"],
          "Conte quantas linhas tem out1.",
          "wc -l out1",
        ),
      ],
      practiceKinds: ["texto"],
    },
    {
      id: "u7-filter",
      unitId: "u7-texto",
      title: "Ordenar, contar e buscar com sort, uniq e grep",
      explanation:
        "sort -n ordena números pelo valor (evitando 10 antes de 2) e combinado com uniq -c conta a frequência de cada linha repetida. grep -n encontra ocorrências de um padrão já indicando o número da linha.",
      helpKeys: ["sort", "uniq", "grep"],
      commands: ["sort -n", "sort | uniq -c", "grep -n"],
      example: {
        fixture: "text",
        steps: [
          { cmd: "sort -n nums.txt", note: "Ordena numericamente em vez de ordem alfabética." },
          { cmd: "sort words.txt | uniq -c", note: "Agrupa iguais adjacentes e conta cada um." },
          { cmd: "grep -n ERR log.txt", note: "Mostra cada linha com ERR e seu número." },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["nums.txt", "words.txt"],
          ["$ cat nums.txt", "10", "2", "1"],
          "Ordene nums.txt em ordem numérica.",
          "sort -n nums.txt",
        ),
        ex(
          "~/contest",
          ["nums.txt", "words.txt"],
          ["$ ls", "nums.txt  words.txt"],
          "Ordene words.txt e conte as ocorrências de cada linha com uniq -c.",
          "sort words.txt | uniq -c",
        ),
        ex(
          "~/contest",
          ["log.txt", "nums.txt"],
          ["$ ls", "log.txt  nums.txt"],
          "Procure ERR em log.txt mostrando o número da linha.",
          "grep -n ERR log.txt",
        ),
      ],
      unlocksKind: "texto",
      practiceKinds: ["texto"],
    },
  ],
};
