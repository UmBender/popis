import type { createRng } from "../../core/rng";
import { programById } from "../programs";
import type { ItemSpec, StopState } from "./shared";

export function genIniciar(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 3);
  if (variant === 0) {
    return {
      programId: "sum-loop",
      stop: {
        line: null,
        running: false,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1 at ADDR: file sol.cpp, line 8."],
      },
      prompt: "Execute o programa desde o início até bater no breakpoint.",
      canonical: "run",
      alternatives: ["r", "ru"],
      setupCommands: ["break 8"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 1) {
    return {
      programId: "stdin-sum",
      stop: {
        line: null,
        running: false,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1 at ADDR: file stdin_sum.cpp, line 8."],
      },
      prompt: "Execute o programa lendo a entrada padrão do arquivo in.txt.",
      canonical: "run < in.txt",
      alternatives: ["r < in.txt", "r <in.txt", "ru < in.txt"],
      setupCommands: ["break 8"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 2) {
    return {
      programId: "prefix-sum",
      stop: {
        line: null,
        running: false,
        breakpoints: [],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Reading symbols from ./prefix..."],
      },
      prompt: "Inicie o programa parando automaticamente na entrada de main.",
      canonical: "start",
      alternatives: ["start"],
      setupCommands: [],
      oracleProbe: ["frame"],
    };
  }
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
    prompt: "Encerre o processo em execução sem sair do gdb.",
    canonical: "kill",
    alternatives: ["k", "ki"],
    setupCommands: ["break 8", "run"],
    oracleProbe: ["info program"],
  };
}

export function genBreakLinha(rng: ReturnType<typeof createRng>): ItemSpec {
  const candidates = ["sum-loop", "prefix-sum", "binary-search", "two-pointers", "dp-subset"];
  const prog = programById(rng.pick(candidates));
  const target = rng.pick(prog.targets);
  return {
    programId: prog.id,
    stop: {
      line: null,
      running: false,
      breakpoints: [],
      displays: [],
      frames: [],
      currentFrame: 0,
      sessionLines: [`Reading symbols from ./${prog.id}...`],
    },
    prompt: `Crie um ponto de parada na linha ${String(target.line)} (${target.label}).`,
    canonical: `break ${String(target.line)}`,
    alternatives: [
      `b ${String(target.line)}`,
      `br ${String(target.line)}`,
      `break ${prog.file}:${String(target.line)}`,
      `b ${prog.file}:${String(target.line)}`,
    ],
    setupCommands: [],
    oracleProbe: ["info breakpoints"],
  };
}

export function genBreakFuncao(rng: ReturnType<typeof createRng>): ItemSpec {
  const candidates = [
    "prefix-sum",
    "binary-search",
    "dfs-tree",
    "gcd-rec",
    "struct-point",
    "linked-list",
  ];
  const prog = programById(rng.pick(candidates));
  const nonMain = prog.functions.filter((f) => f.name !== "main");
  const fn = rng.pick(nonMain);
  return {
    programId: prog.id,
    stop: {
      line: null,
      running: false,
      breakpoints: [],
      displays: [],
      frames: [],
      currentFrame: 0,
      sessionLines: [`Reading symbols from ./${prog.id}...`],
    },
    prompt: `Crie um ponto de parada na entrada da função ${fn.name}.`,
    canonical: `break ${fn.name}`,
    alternatives: [
      `b ${fn.name}`,
      `brea ${fn.name}`,
      `break ${prog.file}:${fn.name}`,
      `b ${prog.file}:${fn.name}`,
    ],
    setupCommands: [],
    oracleProbe: ["info breakpoints"],
  };
}

export function genTbreak(rng: ReturnType<typeof createRng>): ItemSpec {
  const byFunc = rng.int(0, 1) === 1;
  if (byFunc) {
    const prog = programById(rng.pick(["prefix-sum", "binary-search", "gcd-rec", "struct-point"]));
    const fn = rng.pick(prog.functions.filter((f) => f.name !== "main"));
    return {
      programId: prog.id,
      stop: {
        line: null,
        running: false,
        breakpoints: [],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: [`Reading symbols from ./${prog.id}...`],
      },
      prompt: `Crie um ponto de parada temporário (que some ao parar) na função ${fn.name}.`,
      canonical: `tbreak ${fn.name}`,
      alternatives: [`tb ${fn.name}`, `tbr ${prog.file}:${fn.name}`],
      setupCommands: [],
      oracleProbe: ["info breakpoints"],
    };
  }
  const prog = programById(rng.pick(["sum-loop", "two-pointers", "dp-subset"]));
  const target = rng.pick(prog.targets);
  return {
    programId: prog.id,
    stop: {
      line: null,
      running: false,
      breakpoints: [],
      displays: [],
      frames: [],
      currentFrame: 0,
      sessionLines: [`Reading symbols from ./${prog.id}...`],
    },
    prompt: `Crie um ponto de parada temporário na linha ${String(target.line)}.`,
    canonical: `tbreak ${String(target.line)}`,
    alternatives: [`tb ${String(target.line)}`, `tb ${prog.file}:${String(target.line)}`],
    setupCommands: [],
    oracleProbe: ["info breakpoints"],
  };
}

export function genBreakCond(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 3);
  if (variant === 0) {
    const val = rng.int(2, 5);
    return {
      programId: "sum-loop",
      stop: {
        line: null,
        running: false,
        breakpoints: [],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Reading symbols from ./sum-loop..."],
      },
      prompt: `Pare na linha 8 só quando i == ${String(val)}.`,
      canonical: `break 8 if i == ${String(val)}`,
      alternatives: [
        `b 8 if i==${String(val)}`,
        `break sol.cpp:8 if ${String(val)} == i`,
        `br 8 if (i == ${String(val)})`,
      ],
      setupCommands: [],
      oracleProbe: ["run", "frame", "print i"],
    };
  }
  if (variant === 1) {
    const val = rng.int(2, 4);
    return {
      programId: "prefix-sum",
      stop: {
        line: null,
        running: false,
        breakpoints: [],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Reading symbols from ./prefix-sum..."],
      },
      prompt: `Pare na linha 11 só quando i == ${String(val)}.`,
      canonical: `break 11 if i == ${String(val)}`,
      alternatives: [`b 11 if i==${String(val)}`, `b prefix.cpp:11 if ${String(val)} == i`],
      setupCommands: [],
      oracleProbe: ["run", "frame", "print i"],
    };
  }
  if (variant === 2) {
    const val = rng.int(2, 5);
    return {
      programId: "dfs-tree",
      stop: {
        line: null,
        running: false,
        breakpoints: [],
        displays: [],
        frames: [],
        currentFrame: 0,
        sessionLines: ["Reading symbols from ./dfs-tree..."],
      },
      prompt: `Pare na função dfs só quando u == ${String(val)}.`,
      canonical: `break dfs if u == ${String(val)}`,
      alternatives: [`b dfs if u==${String(val)}`, `break dfs.cpp:dfs if ${String(val)} == u`],
      setupCommands: [],
      oracleProbe: ["run", "frame", "print u"],
    };
  }
  const thresh = rng.int(4, 7);
  return {
    programId: "two-pointers",
    stop: {
      line: null,
      running: false,
      breakpoints: [],
      displays: [],
      frames: [],
      currentFrame: 0,
      sessionLines: ["Reading symbols from ./two-pointers..."],
    },
    prompt: `Pare na linha 9 só quando cur > ${String(thresh)}.`,
    canonical: `break 9 if cur > ${String(thresh)}`,
    alternatives: [`b 9 if cur>${String(thresh)}`, `b twoptr.cpp:9 if ${String(thresh)} < cur`],
    setupCommands: [],
    oracleProbe: ["run", "frame", "print cur"],
  };
}

export function genCondition(rng: ReturnType<typeof createRng>): ItemSpec {
  const bpId = rng.int(1, 2);
  const val = rng.int(2, 5);
  return {
    programId: "sum-loop",
    stop: {
      line: 8,
      running: true,
      breakpoints: [
        { id: 1, line: 7, enabled: true },
        { id: 2, line: 8, enabled: true },
      ],
      displays: [],
      frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
      currentFrame: 0,
      sessionLines: [
        "Breakpoint 1 at ADDR: file sol.cpp, line 7.",
        "Breakpoint 2 at ADDR: file sol.cpp, line 8.",
      ],
    },
    prompt: `Faça o breakpoint ${String(bpId)} disparar apenas quando i == ${String(val)}.`,
    canonical: `condition ${String(bpId)} i == ${String(val)}`,
    alternatives: [
      `cond ${String(bpId)} i==${String(val)}`,
      `condition ${String(bpId)} ${String(val)} == i`,
    ],
    setupCommands: ["break 7", "break 8"],
    oracleProbe: ["run", "frame", "print i"],
  };
}

export function genGerir(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 3);
  const stop: StopState = {
    line: 8,
    running: true,
    breakpoints: [
      { id: 1, line: 8, enabled: true },
      { id: 2, line: 10, enabled: variant !== 3 },
    ],
    displays: [],
    frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
    currentFrame: 0,
    sessionLines: ["Breakpoint 1, main () at sol.cpp:8", "8\t    sum += a[i];"],
  };
  if (variant === 0) {
    return {
      programId: "sum-loop",
      stop,
      prompt: "Liste todos os pontos de parada ativos e desativados.",
      canonical: "info breakpoints",
      alternatives: ["i b", "info b", "inf br"],
      setupCommands: ["break 8", "break 10"],
      oracleProbe: ["info breakpoints"],
    };
  }
  if (variant === 1) {
    const id = rng.int(1, 2);
    return {
      programId: "sum-loop",
      stop,
      prompt: `Apague o breakpoint ${String(id)}.`,
      canonical: `delete ${String(id)}`,
      alternatives: [`d ${String(id)}`, `del ${String(id)}`],
      setupCommands: ["break 8", "break 10"],
      oracleProbe: ["info breakpoints"],
    };
  }
  if (variant === 2) {
    const id = rng.int(1, 2);
    return {
      programId: "sum-loop",
      stop,
      prompt: `Desative o breakpoint ${String(id)} sem apagá-lo.`,
      canonical: `disable ${String(id)}`,
      alternatives: [`dis ${String(id)}`, `disa ${String(id)}`],
      setupCommands: ["break 8", "break 10"],
      oracleProbe: ["info breakpoints"],
    };
  }
  return {
    programId: "sum-loop",
    stop,
    prompt: "Reative o breakpoint 2 que está desativado.",
    canonical: "enable 2",
    alternatives: ["en 2"],
    setupCommands: ["break 8", "break 10", "disable 2"],
    oracleProbe: ["info breakpoints"],
  };
}

export function genIgnore(rng: ReturnType<typeof createRng>): ItemSpec {
  const count = rng.int(2, 5);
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
    prompt: `Ignore as próximas ${String(count)} passagens do breakpoint 1.`,
    canonical: `ignore 1 ${String(count)}`,
    alternatives: [`ig 1 ${String(count)}`],
    setupCommands: ["break 8"],
    oracleProbe: ["info breakpoints"],
  };
}
