import type { createRng } from "../../core/rng";
import type { ItemSpec } from "./shared";

export function genVigia(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 3);
  if (variant === 0) {
    const expr = rng.pick(["cur", "best"]);
    return {
      programId: "two-pointers",
      stop: {
        line: 7,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "twoptr.cpp", line: 7, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at twoptr.cpp:7"],
      },
      prompt: `Crie uma vigia que pare sempre que ${expr} mudar de valor.`,
      canonical: `watch ${expr}`,
      alternatives: [`wa ${expr}`],
      setupCommands: ["break 7", "run"],
      oracleProbe: ["info breakpoints"],
    };
  }
  if (variant === 1) {
    return {
      programId: "two-pointers",
      stop: {
        line: 7,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "twoptr.cpp", line: 7, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at twoptr.cpp:7"],
      },
      prompt: "Crie uma vigia de leitura para parar quando limit for lida.",
      canonical: "rwatch limit",
      alternatives: ["rw limit"],
      setupCommands: ["break 7", "run"],
      oracleProbe: ["info breakpoints"],
    };
  }
  if (variant === 2) {
    return {
      programId: "two-pointers",
      stop: {
        line: 7,
        running: true,
        breakpoints: [{ id: 1, line: 7, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "twoptr.cpp", line: 7, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at twoptr.cpp:7"],
      },
      prompt: "Crie uma vigia de acesso (leitura ou escrita) sobre cur.",
      canonical: "awatch cur",
      alternatives: ["aw cur"],
      setupCommands: ["break 7", "run"],
      oracleProbe: ["info breakpoints"],
    };
  }
  return {
    programId: "linked-list",
    stop: {
      line: 16,
      running: true,
      breakpoints: [{ id: 1, line: 16, enabled: true }],
      displays: [],
      frames: [{ index: 0, func: "main", file: "list.cpp", line: 16, isUser: true }],
      currentFrame: 0,
      sessionLines: ["Breakpoint 1, main () at list.cpp:16", "16\t    bump(cur);"],
    },
    prompt: "Vigie diretamente o endereço de memória de cur->val (mesmo se cur mudar depois).",
    canonical: "watch -l cur->val",
    alternatives: ["wa -l cur->val", "watch -location cur->val"],
    setupCommands: ["break 16", "run"],
    oracleProbe: ["info breakpoints"],
  };
}

export function genMudar(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 2);
  if (variant === 0) {
    const val = rng.int(10, 99);
    return {
      programId: "sum-loop",
      stop: {
        line: 8,
        running: true,
        breakpoints: [{ id: 1, line: 8, enabled: true }],
        displays: [],
        frames: [{ index: 0, func: "main", file: "sol.cpp", line: 8, isUser: true }],
        currentFrame: 0,
        sessionLines: ["Breakpoint 1, main () at sol.cpp:8"],
      },
      prompt: `Altere o valor da variável sum para ${String(val)}.`,
      canonical: `set var sum = ${String(val)}`,
      alternatives: [
        `set variable sum = ${String(val)}`,
        `set sum = ${String(val)}`,
        `print sum = ${String(val)}`,
        `p sum = ${String(val)}`,
      ],
      setupCommands: ["break 8", "run"],
      oracleProbe: ["print sum"],
    };
  }
  if (variant === 1) {
    const val = rng.int(1, 5);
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
      prompt: `Troque o valor de lo para ${String(val)} durante a parada.`,
      canonical: `set var lo = ${String(val)}`,
      alternatives: [`p lo = ${String(val)}`, `set variable lo = ${String(val)}`],
      setupCommands: ["break 6", "run"],
      oracleProbe: ["print lo"],
    };
  }
  const a = rng.pick([12, 24, 36]);
  const b = rng.pick([8, 18]);
  return {
    programId: "gcd-rec",
    stop: {
      line: 12,
      running: true,
      breakpoints: [{ id: 1, line: 12, enabled: true }],
      displays: [],
      frames: [{ index: 0, func: "main", file: "gcd.cpp", line: 12, isUser: true }],
      currentFrame: 0,
      sessionLines: ["Breakpoint 1, main () at gcd.cpp:12"],
    },
    prompt: `Chame a função gcd(${String(a)}, ${String(b)}) diretamente pelo gdb.`,
    canonical: `call gcd(${String(a)}, ${String(b)})`,
    alternatives: [`cal gcd(${String(a)},${String(b)})`],
    setupCommands: ["break 12", "run"],
    oracleProbe: ["frame"],
  };
}

export function genCrash(rng: ReturnType<typeof createRng>): ItemSpec {
  const variant = rng.int(0, 2);
  if (variant === 0) {
    return {
      programId: "segfault-ptr",
      stop: {
        line: 10,
        running: true,
        breakpoints: [],
        displays: [],
        frames: [
          {
            index: 0,
            func: "sum_nodes",
            file: "segv.cpp",
            line: 10,
            args: "p=0x0, steps=2",
            isUser: true,
          },
          { index: 1, func: "solve", file: "segv.cpp", line: 19, isUser: true },
          { index: 2, func: "main", file: "segv.cpp", line: 22, isUser: true },
        ],
        currentFrame: 0,
        signal: "SIGSEGV",
        sessionLines: [
          "Program received signal SIGSEGV, Segmentation fault.",
          "ADDR in sum_nodes (p=0x0, steps=2) at segv.cpp:10",
          "10\t    total += p->val;",
        ],
      },
      prompt:
        "O programa recebeu SIGSEGV. Veja a pilha de chamadas para descobrir quem chamou sum_nodes.",
      canonical: "bt",
      alternatives: ["backtrace", "where"],
      setupCommands: ["run"],
      oracleProbe: ["frame"],
    };
  }
  if (variant === 1) {
    return {
      programId: "abort-assert",
      stop: {
        line: 4,
        running: true,
        breakpoints: [],
        displays: [],
        frames: [
          {
            index: 0,
            func: "__pthread_kill_implementation",
            file: "libc.so.6",
            line: null,
            isUser: false,
          },
          { index: 1, func: "raise", file: "libc.so.6", line: null, isUser: false },
          { index: 2, func: "abort", file: "libc.so.6", line: null, isUser: false },
          {
            index: 3,
            func: "__libc_message_impl.cold",
            file: "libc.so.6",
            line: null,
            isUser: false,
          },
          { index: 4, func: "__assert_fail", file: "libc.so.6", line: null, isUser: false },
          { index: 5, func: "check_idx", file: "abort.cpp", line: 4, args: "idx=-3", isUser: true },
          { index: 6, func: "process", file: "abort.cpp", line: 8, args: "x=2", isUser: true },
          { index: 7, func: "main", file: "abort.cpp", line: 11, isUser: true },
        ],
        currentFrame: 0,
        signal: "SIGABRT",
        sessionLines: [
          "Program received signal SIGABRT, Aborted.",
          "#0..#4  (funções internas da libc)",
          "#5  check_idx (idx=-3) at abort.cpp:4",
          "#6  process (x=2) at abort.cpp:8",
        ],
      },
      prompt:
        "O assert abortou dentro da libc (#0). Selecione o frame #5 (check_idx), no seu código.",
      canonical: "frame 5",
      alternatives: ["f 5", "up 5"],
      setupCommands: ["run"],
      oracleProbe: ["frame"],
    };
  }
  return {
    programId: "throw-oob",
    stop: {
      line: null,
      running: false,
      breakpoints: [],
      displays: [],
      frames: [],
      currentFrame: 0,
      sessionLines: ["Reading symbols from ./throw-oob..."],
    },
    prompt: "Configure o gdb para parar assim que uma exceção C++ for lançada.",
    canonical: "catch throw",
    alternatives: ["cat t", "cat throw"],
    setupCommands: [],
    oracleProbe: ["info breakpoints"],
  };
}
