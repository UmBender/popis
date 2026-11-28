import { ex, type ShellUnit } from "./shared";

export const U6_LIMITES: ShellUnit = {
  id: "u6-limites",
  number: 6,
  title: "Limites",
  lessons: [
    {
      id: "u6-limits",
      unitId: "u6-limites",
      title: "Pilha e memória com ulimit",
      explanation:
        "No Linux, a pilha padrão de 8 MB derruba uma DFS recursiva em árvores grandes com SIGSEGV mesmo quando o algoritmo está certo. Use ulimit -s unlimited (ou um valor em KB) para subir a pilha, ulimit -v para limitar a memória virtual e ulimit -a para conferir todos os limites.",
      helpKeys: ["ulimit"],
      commands: ["ulimit -s unlimited", "ulimit -v 524288", "ulimit -a"],
      example: {
        fixture: "limits",
        steps: [
          { cmd: "ulimit -s 65536 && ulimit -s", note: "Ajusta o limite da pilha para 64 MB." },
          {
            cmd: "ulimit -s unlimited && ulimit -s",
            note: "Libera o limite da pilha na sessão.",
          },
        ],
      },
      exercises: [
        ex(
          "~/contest",
          ["dfs.cpp", "dfs", "in1"],
          ["$ ./dfs < in1", "Segmentation fault"],
          "Libere o limite de pilha para unlimited.",
          "ulimit -s unlimited",
        ),
        ex(
          "~/contest",
          ["sol.cpp", "sol"],
          ["$ ulimit -v", "unlimited"],
          "Limite a memória virtual a 524288 KB.",
          "ulimit -v 524288",
        ),
        ex(
          "~/contest",
          ["sol.cpp", "sol"],
          ["$ pwd", "/home/contest"],
          "Liste todos os limites da sessão atual.",
          "ulimit -a",
        ),
      ],
      unlocksKind: "limites",
      practiceKinds: ["limites"],
    },
  ],
};
