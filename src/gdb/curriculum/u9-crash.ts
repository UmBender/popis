import { emptyStop, ex, stopAt, type GdbUnit } from "./shared";

// Unit 9: Crash
export const U9_CRASH: GdbUnit = {
  id: "u9-crash",
  number: 9,
  title: "Crash",
  lessons: [
    {
      id: "u9-signals",
      unitId: "u9-crash",
      title: "Investigar SIGSEGV, SIGFPE e SIGABRT",
      explanation:
        "Quando o programa recebe SIGSEGV (acesso inválido), SIGFPE (divisão por zero) ou SIGABRT (assert), o gdb para automaticamente no ponto da falha. O primeiro passo é rodar bt para ver a linha e a pilha de chamadas.",
      helpKeys: [],
      commands: ["run", "bt", "info args"],
      example: {
        programId: "segfault-ptr",
        steps: [
          { cmd: "run", note: "roda até o SIGSEGV em p->val" },
          { cmd: "bt", note: "mostra sum_nodes <- solve <- main com p=0x0" },
          { cmd: "print p", note: "confirma que o ponteiro p é nulo (0x0)" },
        ],
      },
      exercises: [
        ex(
          "segfault-ptr",
          stopAt("segfault-ptr", 10, ["Program received signal SIGSEGV, Segmentation fault."], {
            breakpoints: [],
            signal: "SIGSEGV",
            frames: [
              { index: 0, func: "sum_nodes", file: "segv.cpp", line: 10, isUser: true },
              { index: 1, func: "solve", file: "segv.cpp", line: 19, isUser: true },
              { index: 2, func: "main", file: "segv.cpp", line: 22, isUser: true },
            ],
          }),
          "O programa parou em SIGSEGV. Veja a pilha de chamadas.",
          "bt",
        ),
        ex(
          "divzero-fpe",
          stopAt("divzero-fpe", 3, ["Program received signal SIGFPE, Arithmetic exception."], {
            breakpoints: [],
            signal: "SIGFPE",
            frames: [
              { index: 0, func: "ratio", file: "sigfpe.cpp", line: 3, isUser: true },
              { index: 1, func: "compute", file: "sigfpe.cpp", line: 7, isUser: true },
            ],
          }),
          "O programa parou em SIGFPE. Veja os argumentos de ratio.",
          "info args",
        ),
        ex(
          "divzero-fpe",
          stopAt("divzero-fpe", 3, ["Program received signal SIGFPE, Arithmetic exception."], {
            breakpoints: [],
            signal: "SIGFPE",
            frames: [
              { index: 0, func: "ratio", file: "sigfpe.cpp", line: 3, isUser: true },
              { index: 1, func: "compute", file: "sigfpe.cpp", line: 7, isUser: true },
            ],
          }),
          "Veja a pilha de chamadas para achar quem passou den = 0.",
          "bt",
        ),
      ],
      practiceKinds: ["crash"],
    },
    {
      id: "u9-up-user",
      unitId: "u9-crash",
      title: "Subir da biblioteca até o seu código",
      explanation:
        "Em SIGABRT ou falhas dentro da biblioteca padrão, os primeiros frames (#0, #1, …) pertencem à libc ou libstdc++. Use bt para achar o primeiro frame do seu arquivo e pule para lá com frame N ou up.",
      helpKeys: [],
      commands: ["bt", "frame <N>", "up <N>"],
      example: {
        programId: "abort-assert",
        steps: [
          { cmd: "run", note: "falha no assert e para dentro da libc com SIGABRT" },
          { cmd: "bt", note: "mostra frames da libc seguidos por check_idx em abort.cpp:4" },
          { cmd: "frame 5", note: "sobe direto para check_idx no seu código" },
          { cmd: "print idx", note: "mostra idx = -3, a causa do assert" },
        ],
      },
      exercises: [
        ex(
          "abort-assert",
          stopAt("abort-assert", 4, ["Program received signal SIGABRT, Aborted."], {
            breakpoints: [],
            signal: "SIGABRT",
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
              { index: 5, func: "check_idx", file: "abort.cpp", line: 4, isUser: true },
              { index: 6, func: "process", file: "abort.cpp", line: 8, isUser: true },
              { index: 7, func: "main", file: "abort.cpp", line: 11, isUser: true },
            ],
            currentFrame: 0,
          }),
          "Você está em #0 (libc). Vá para o frame #5 (check_idx), no seu código.",
          "frame 5",
        ),
        ex(
          "abort-assert",
          stopAt("abort-assert", 4, ["No frame #5 (check_idx)"], {
            breakpoints: [],
            signal: "SIGABRT",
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
              { index: 5, func: "check_idx", file: "abort.cpp", line: 4, isUser: true },
              { index: 6, func: "process", file: "abort.cpp", line: 8, isUser: true },
              { index: 7, func: "main", file: "abort.cpp", line: 11, isUser: true },
            ],
            currentFrame: 5,
          }),
          "Agora em #5 (check_idx), suba 1 frame até process (#6).",
          "up",
        ),
        ex(
          "abort-assert",
          stopAt("abort-assert", 8, ["No frame #6 (process)"], {
            breakpoints: [],
            signal: "SIGABRT",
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
              { index: 5, func: "check_idx", file: "abort.cpp", line: 4, isUser: true },
              { index: 6, func: "process", file: "abort.cpp", line: 8, isUser: true },
              { index: 7, func: "main", file: "abort.cpp", line: 11, isUser: true },
            ],
            currentFrame: 6,
          }),
          "Imprima o parâmetro x do frame atual.",
          "print x",
        ),
      ],
      practiceKinds: ["crash"],
    },
    {
      id: "u9-catch-throw",
      unitId: "u9-crash",
      title: "Interceptar exceções com catch throw",
      explanation:
        "catch throw para o programa no momento exato em que uma exceção C++ (std::out_of_range, std::bad_alloc etc.) é lançada, antes de a pilha ser desenrolada. Com bt, você vê logo a linha que disparou a exceção.",
      helpKeys: ["catch throw"],
      commands: ["catch throw"],
      example: {
        programId: "throw-oob",
        steps: [
          { cmd: "catch throw", note: "cria catchpoint para qualquer throw C++" },
          { cmd: "run", note: "para assim que v.at(5) lança std::out_of_range" },
          { cmd: "bt 4", note: "mostra a pilha a partir de __cxa_throw até get_item" },
        ],
      },
      exercises: [
        ex(
          "throw-oob",
          emptyStop(["Reading symbols from ./throw_oob..."]),
          "Configure o gdb para parar assim que uma exceção C++ for lançada.",
          "catch throw",
        ),
        ex(
          "throw-oob",
          {
            ...emptyStop(["Catchpoint 1 (throw)"]),
            breakpoints: [],
          },
          "Execute o programa até disparar o catchpoint de exceção.",
          "run",
        ),
        ex(
          "throw-oob",
          emptyStop(["Reading symbols from ./sol..."]),
          "Intercepte qualquer exceção C++ lançada usando catch throw.",
          "catch throw",
        ),
      ],
      practiceKinds: ["crash"],
    },
  ],
};
