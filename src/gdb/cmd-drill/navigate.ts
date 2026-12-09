import type { createRng } from "../../core/rng";
import type { ItemSpec, StackFrame } from "./shared";

export function genAndar(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 6);
  if (variant === 0) {
    return {
      programId: "prefix-sum",
      stop: {
        line: 13,
        running: true,
        breakpoints: [{ id: 1, line: 13, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "prefix.cpp", line: 13, isUser: true }],
        currentFrame: 0,
        sessionLines: [
          "Breakpoint 1, main () at prefix.cpp:13",
          "13\t  int ans = range_sum(pref, 1, 4);",
        ],
      },
      prompt: "Execute a linha atual pulando por cima da chamada range_sum.",
      canonical: "next",
      alternatives: ["n", "n 1"],
      setupCommands: ["break 13", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 1) {
    return {
      programId: "prefix-sum",
      stop: {
        line: 13,
        running: true,
        breakpoints: [{ id: 1, line: 13, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "prefix.cpp", line: 13, isUser: true }],
        currentFrame: 0,
        sessionLines: [
          "Breakpoint 1, main () at prefix.cpp:13",
          "13\t  int ans = range_sum(pref, 1, 4);",
        ],
      },
      prompt: "Entre na chamada da função range_sum.",
      canonical: "step",
      alternatives: ["s", "s 1"],
      setupCommands: ["break 13", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 2) {
    const count = rng.int(2, 3);
    return {
      programId: "sum-loop",
      stop: {
        line: 6,
        running: true,
        breakpoints: [{ id: 1, line: 6, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 6, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:6", "6\t  int sum = 0;"],
      },
      prompt: `Avance ${String(count)} linhas de uma vez sem entrar em funções.`,
      canonical: `next ${String(count)}`,
      alternatives: [`n ${String(count)}`],
      setupCommands: ["break 6", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 3) {
    return {
      programId: "binary-search",
      stop: {
        line: 5,
        running: true,
        breakpoints: [{ id: 1, line: 5, enabled: true }],
        displays: [],
        frames: [
          {
            index: 0,
            func: "lower_idx",
            file: "bsearch.cpp",
            line: 5,
            args: "a=ADDR, n=7, target=16",
            isUser: true,
          },
          { index: 1, func: "main", file: "bsearch.cpp", line: 16, isUser: true },
        ],
        currentFrame: 0,
        sessionLines: [
          "Breakpoint 1, lower_idx (...) at bsearch.cpp:5",
          "5\t    int mid = lo + (hi - lo) / 2;",
        ],
      },
      prompt: "Execute até a função lower_idx retornar para main.",
      canonical: "finish",
      alternatives: ["fin"],
      setupCommands: ["break 5", "run", "delete 1"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 4) {
    return {
      programId: "sum-loop",
      stop: {
        line: 8,
        running: true,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "8\t    sum += a[i];"],
      },
      prompt: "Avance até a linha 10 (fora do laço) usando until.",
      canonical: "until 10",
      alternatives: ["u 10", "unt 10", "u sol.cpp:10"],
      setupCommands: ["break 8", "run", "delete 1"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 5) {
    return {
      programId: "sum-loop",
      stop: {
        line: 6,
        running: true,
        breakpoints: [{ id: 1, line: 6, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 6, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:6", "6\t  int sum = 0;"],
      },
      prompt: "Continue até a linha 10 usando advance.",
      canonical: "advance 10",
      alternatives: ["adv 10", "advance sol.cpp:10"],
      setupCommands: ["break 6", "run"],
      oracleProbe: ["frame"],
    };
  }
  const hits = rng.int(2, 4);
  return {
    programId: "sum-loop",
    stop: {
      line: 8,
      running: true,
      breakpoints: [{ id: 1, line: 8, enabled: true }],
      displays: [],
      frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
      currentFrame: 0,
      sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "8\t    sum += a[i];"],
    },
    prompt: `Continue a execução parando somente na ${String(hits)}ª próxima passagem pelo breakpoint.`,
    canonical: `continue ${String(hits)}`,
    alternatives: [`c ${String(hits)}`, `cont ${String(hits)}`],
    setupCommands: ["break 8", "run"],
    oracleProbe: ["frame", "print i"],
  };
}

export function genOlhar(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 5);
  if (variant === 0) {
    const expr = rng.pick(["sum", "a[i]", "i"]);
    return {
      programId: "sum-loop",
      stop: {
        line: 8,
        running: true,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "8\t    sum += a[i];"],
      },
      prompt: `Imprima o valor atual de ${expr}.`,
      canonical: `print ${expr}`,
      alternatives: [`p ${expr}`, `inspect ${expr}`],
      setupCommands: ["break 8", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 1) {
    const expr = rng.pick(["sum", "i"]);
    return {
      programId: "sum-loop",
      stop: {
        line: 8,
        running: true,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "8\t    sum += a[i];"],
      },
      prompt: `Mostre ${expr} automaticamente a cada parada.`,
      canonical: `display ${expr}`,
      alternatives: [`disp ${expr}`],
      setupCommands: ["break 8", "run"],
      oracleProbe: ["info display"],
    };
  }
  if (variant === 2) {
    return {
      programId: "sum-loop",
      stop: {
        line: 8,
        running: true,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [{ id: 1, expr: "sum" }],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "1: sum = 0"],
      },
      prompt: "Remova o display 1 da exibição automática.",
      canonical: "undisplay 1",
      alternatives: ["und 1"],
      setupCommands: ["break 8", "run", "display sum"],
      oracleProbe: ["info display"],
    };
  }
  if (variant === 3) {
    return {
      programId: "binary-search",
      stop: {
        line: 6,
        running: true,
        breakpoints: [{ id: 1, line: 6, enabled: true }],
        displays: [],
        frames: [
          {
            index: 0,
            func: "lower_idx",
            file: "bsearch.cpp",
            line: 6,
            args: "a=ADDR, n=7, target=16",
            isUser: true,
          },
          { index: 1, func: "main", file: "bsearch.cpp", line: 16, isUser: true },
        ],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"],
      },
      prompt: "Liste todas as variáveis locais da função atual.",
      canonical: "info locals",
      alternatives: ["i lo", "inf locals"],
      setupCommands: ["break 6", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 4) {
    return {
      programId: "binary-search",
      stop: {
        line: 6,
        running: true,
        breakpoints: [{ id: 1, line: 6, enabled: true }],
        displays: [],
        frames: [
          {
            index: 0,
            func: "lower_idx",
            file: "bsearch.cpp",
            line: 6,
            args: "a=ADDR, n=7, target=16",
            isUser: true,
          },
          { index: 1, func: "main", file: "bsearch.cpp", line: 16, isUser: true },
        ],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"],
      },
      prompt: "Liste os argumentos recebidos pela função atual.",
      canonical: "info args",
      alternatives: ["i ar", "inf args"],
      setupCommands: ["break 6", "run"],
      oracleProbe: ["frame"],
    };
  }
  return {
    programId: "binary-search",
    stop: {
      line: 6,
      running: true,
      breakpoints: [{ id: 1, line: 6, enabled: true }],
      displays: [],
      frames: [{ index: 0, func: "lower_idx", file: "bsearch.cpp", line: 6, isUser: true }],
      currentFrame: 0,
      sessionLines: ["Breakpoint 1, lower_idx (...) at bsearch.cpp:6"],
    },
    prompt: "Mostre o código-fonte ao redor da função lower_idx.",
    canonical: "list lower_idx",
    alternatives: ["l lower_idx", "li lower_idx", "l bsearch.cpp:lower_idx"],
    setupCommands: ["break 6", "run"],
    oracleProbe: ["frame"],
  };
}

export function genPilha(rng: ReturnType<typeof createRng>): ItemSpec {
  const frames: readonly StackFrame[] = [
    {
      index: 0,
      func: "dfs",
      file: "dfs.cpp",
      line: 6,
      args: "u=4, parent=2, depth=2",
      isUser: true,
    },
    {
      index: 1,
      func: "dfs",
      file: "dfs.cpp",
      line: 9,
      args: "u=2, parent=1, depth=1",
      isUser: true,
    },
    {
      index: 2,
      func: "dfs",
      file: "dfs.cpp",
      line: 9,
      args: "u=1, parent=0, depth=0",
      isUser: true,
    },
    { index: 3, func: "main", file: "dfs.cpp", line: 19, isUser: true },
  ];
  const variant = rng.int(0, 3);
  if (variant === 0) {
    return {
      programId: "dfs-tree",
      stop: {
        line: 7,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
        displays: [],
        frames,
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, dfs (u=4, parent=2, depth=2) at dfs.cpp:7"],
      },
      prompt: "Mostre toda a pilha de chamadas atual.",
      canonical: "bt",
      alternatives: ["backtrace", "where", "ba"],
      setupCommands: ["break 7 if u == 4", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 1) {
    const target = rng.int(1, 3);
    return {
      programId: "dfs-tree",
      stop: {
        line: 7,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
        displays: [],
        frames,
        currentFrame: 0,
        sessionLines: [
          "#0  dfs (u=4, parent=2, depth=2) at dfs.cpp:7",
          "#1  dfs (u=2, parent=1, depth=1) at dfs.cpp:11",
          "#2  dfs (u=1, parent=0, depth=0) at dfs.cpp:11",
          "#3  main () at dfs.cpp:30",
        ],
      },
      prompt: `Vá diretamente para o frame #${String(target)} da pilha.`,
      canonical: `frame ${String(target)}`,
      alternatives: [`f ${String(target)}`, `up ${String(target)}`],
      setupCommands: ["break 7 if u == 4", "run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 2) {
    return {
      programId: "dfs-tree",
      stop: {
        line: 11,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
        displays: [],
        frames,
        currentFrame: 1,
        sessionLines: [
          "#1  dfs (u=2, parent=1, depth=1) at dfs.cpp:11",
          "#2  dfs (u=1, parent=0, depth=0) at dfs.cpp:11",
          "#3  main () at dfs.cpp:30",
        ],
      },
      prompt: "Você está no frame #1. Suba 2 frames até o chamador em main (#3).",
      canonical: "up 2",
      alternatives: ["frame 3", "f 3"],
      setupCommands: ["break 7 if u == 4", "run", "frame 1"],
      oracleProbe: ["frame"],
    };
  }
  return {
    programId: "dfs-tree",
    stop: {
      line: 30,
      running: true,
      breakpoints: [{ id: 1, line: 7, enabled: true, cond: "u == 4" }],
      displays: [],
      frames,
      currentFrame: 3,
      sessionLines: ["#2  dfs (u=1, parent=0, depth=0) at dfs.cpp:11", "#3  main () at dfs.cpp:30"],
    },
    prompt: "Você está no frame #3 (main). Desça 1 frame para o frame #2.",
    canonical: "down",
    alternatives: ["do", "down 1", "frame 2", "f 2"],
    setupCommands: ["break 7 if u == 4", "run", "frame 3"],
    oracleProbe: ["frame"],
  };
}
