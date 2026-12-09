import { emptyStop, ex, stopAt, type GdbUnit } from "./shared";

// Unit 1: Preparar
export const U1_PREPARAR: GdbUnit = {
  id: "u1-preparar",
  number: 1,
  title: "Preparar",
  lessons: [
    {
      id: "u1-compile",
      unitId: "u1-preparar",
      title: "Compilar com -g -O0 e abrir no gdb",
      explanation:
        "Compile com g++ -g -O0 sol.cpp -o sol: -g grava linhas e variáveis no binário, e -O0 impede otimizações que escondem variáveis ou embaralham linhas. Depois abra o executável no depurador com gdb ./sol.",
      helpKeys: ["gdb"],
      commands: ["g++ -g -O0 sol.cpp -o sol", "gdb ./sol", "run < in.txt"],
      example: {
        programId: "sum-loop",
        steps: [
          { cmd: "start", note: "abre e para na primeira linha de main com símbolos de -g" },
          { cmd: "list", note: "mostra as linhas do código gravadas no binário" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          emptyStop(["$ g++ -g -O0 sol.cpp -o sol"]),
          "Abra o executável ./sol no gdb.",
          "gdb ./sol",
        ),
        ex(
          "stdin-sum",
          emptyStop(["Reading symbols from ./stdin_sum..."]),
          "Execute o programa lendo a entrada do arquivo in.txt.",
          "run < in.txt",
        ),
        ex(
          "prefix-sum",
          emptyStop(["$ g++ -g -O0 prefix.cpp -o prefix"]),
          "Abra o executável ./prefix no gdb.",
          "gdb ./prefix",
        ),
      ],
      practiceKinds: ["iniciar"],
    },
    {
      id: "u1-run",
      unitId: "u1-preparar",
      title: "Iniciar com run e start",
      explanation:
        "run (ou r) executa o programa do início até um breakpoint, erro ou término, e aceita redirecionamento < in.txt. start cria uma parada temporária em main e já começa a execução.",
      helpKeys: ["run", "start"],
      commands: ["run", "run < in.txt", "start"],
      example: {
        programId: "stdin-sum",
        steps: [
          { cmd: "start", note: "para automaticamente na entrada de main" },
          { cmd: "break 8", note: "marca a linha de leitura de x" },
          { cmd: "run < in.txt", note: "reinicia lendo os dados de in.txt" },
        ],
      },
      exercises: [
        ex(
          "prefix-sum",
          emptyStop(["Reading symbols from ./prefix..."]),
          "Inicie o programa parando automaticamente na entrada de main.",
          "start",
        ),
        ex(
          "sum-loop",
          {
            ...emptyStop(["Breakpoint 1 at ADDR: file sol.cpp, line 8."]),
            breakpoints: [{ id: 1, line: 8, enabled: true }],
          },
          "Execute o programa desde o início até bater no breakpoint.",
          "run",
        ),
        ex(
          "stdin-sum",
          {
            ...emptyStop(["Breakpoint 1 at ADDR: file stdin_sum.cpp, line 8."]),
            breakpoints: [{ id: 1, line: 8, enabled: true }],
          },
          "Execute o programa redirecionando a entrada de in.txt.",
          "run < in.txt",
        ),
      ],
      practiceKinds: ["iniciar"],
    },
    {
      id: "u1-stop",
      unitId: "u1-preparar",
      title: "Encerrar com kill e quit",
      explanation:
        "kill (ou k) encerra o processo em depuração mantendo o gdb e seus breakpoints abertos. quit (ou q) fecha o gdb por completo.",
      helpKeys: ["kill", "quit"],
      commands: ["kill", "quit"],
      example: {
        programId: "sum-loop",
        setup: ["break 8", "run"],
        steps: [
          { cmd: "kill", note: "mata o processo em execução sem perder o breakpoint 1" },
          { cmd: "info breakpoints", note: "confirma que o breakpoint 1 continua lá" },
        ],
      },
      exercises: [
        ex(
          "sum-loop",
          stopAt("sum-loop", 8, ["Breakpoint 1, main () at sol.cpp:8"]),
          "Encerre o processo atual sem sair do gdb.",
          "kill",
        ),
        ex("sum-loop", emptyStop(["[Inferior 1 (process N) killed]"]), "Saia do gdb.", "quit"),
        ex(
          "prefix-sum",
          stopAt("prefix-sum", 11, ["Breakpoint 1, main () at prefix.cpp:11"]),
          "Interrompa a execução atual mantendo a sessão do gdb aberta.",
          "kill",
        ),
      ],
      practiceKinds: ["iniciar"],
    },
  ],
};
