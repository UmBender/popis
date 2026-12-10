import { ex, stopAt, type GdbUnit } from "./shared";

// Unit 5: Pilha
export const U5_PILHA: GdbUnit = {
  id: "u5-pilha",
  number: 5,
  title: "Pilha",
  lessons: [
    {
      id: "u5-backtrace",
      unitId: "u5-pilha",
      title: "Ler a pilha com backtrace",
      explanation:
        "backtrace (ou bt, where) mostra a pilha completa de chamadas do frame #0 (onde o programa parou) até main. Em recursões como DFS, cada linha revela os argumentos de cada nível.",
      helpKeys: ["backtrace"],
      commands: ["backtrace", "bt", "where"],
      example: {
        programId: "dfs-tree",
        setup: ["break 7 if u == 4", "run"],
        steps: [{ cmd: "bt", note: "lista a cadeia dfs(4) <- dfs(2) <- dfs(1) <- main" }],
      },
      exercises: [
        ex(
          "dfs-tree",
          stopAt("dfs-tree", 7, ["Breakpoint 1, dfs (u=4, parent=2, depth=2) at dfs.cpp:7"], {
            breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
          }),
          "Exiba toda a pilha de chamadas atual.",
          "bt",
        ),
        ex(
          "gcd-rec",
          stopAt("gcd-rec", 3, ["Breakpoint 1, gcd (a=6, b=0) at gcd.cpp:3"]),
          "Mostre a pilha de chamadas recursivas de gcd.",
          "backtrace",
        ),
        ex(
          "dfs-tree",
          stopAt("dfs-tree", 7, ["Breakpoint 1, dfs (u=4, parent=2, depth=2) at dfs.cpp:7"], {
            breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
          }),
          "Mostre apenas os 2 frames mais internos da pilha.",
          "bt 2",
        ),
      ],
      practiceKinds: ["pilha"],
    },
    {
      id: "u5-frame",
      unitId: "u5-pilha",
      title: "Navegar com frame, up e down",
      explanation:
        "frame N (ou f N) pula direto para o frame #N da pilha para inspecionar suas variáveis locais. up [N] sobe N frames rumo ao chamador e down [N] desce rumo ao frame #0.",
      helpKeys: ["frame", "up", "down"],
      commands: ["frame <N>", "up [N]", "down [N]"],
      example: {
        programId: "dfs-tree",
        setup: ["break 7 if u == 4", "run"],
        steps: [
          { cmd: "up", note: "sobe do frame #0 (u=4) para o #1 (u=2)" },
          { cmd: "print u", note: "lê o u do chamador no frame #1" },
          { cmd: "frame 3", note: "pula direto para main (#3)" },
          { cmd: "down", note: "desce para o frame #2 (u=1)" },
        ],
      },
      exercises: [
        ex(
          "dfs-tree",
          stopAt("dfs-tree", 7, ["#0 dfs(4)  #1 dfs(2)  #2 dfs(1)  #3 main()"], {
            breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
            frames: [
              { index: 0, func: "dfs", file: "dfs.cpp", line: 7, isUser: true },
              { index: 1, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 2, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 3, func: "main", file: "dfs.cpp", line: 30, isUser: true },
            ],
            currentFrame: 0,
          }),
          "Vá para o frame #2 da pilha.",
          "frame 2",
        ),
        ex(
          "dfs-tree",
          stopAt("dfs-tree", 11, ["No frame #1 (dfs u=2)"], {
            breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
            frames: [
              { index: 0, func: "dfs", file: "dfs.cpp", line: 7, isUser: true },
              { index: 1, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 2, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 3, func: "main", file: "dfs.cpp", line: 30, isUser: true },
            ],
            currentFrame: 1,
          }),
          "Você está no frame #1. Suba 2 frames até #3 (main).",
          "up 2",
        ),
        ex(
          "dfs-tree",
          stopAt("dfs-tree", 30, ["No frame #3 (main)"], {
            breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
            frames: [
              { index: 0, func: "dfs", file: "dfs.cpp", line: 7, isUser: true },
              { index: 1, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 2, func: "dfs", file: "dfs.cpp", line: 11, isUser: true },
              { index: 3, func: "main", file: "dfs.cpp", line: 30, isUser: true },
            ],
            currentFrame: 3,
          }),
          "Você está no frame #3. Desça 1 frame para #2.",
          "down",
        ),
      ],
      practiceKinds: ["pilha"],
    },
  ],
};
