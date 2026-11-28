import { outEx, type GdbUnit } from "./shared";

// Unit 11: Expressões (T26 AC-8)
export const U11_EXPRESSOES: GdbUnit = {
  id: "u11-expressoes",
  number: 11,
  title: "Expressões",
  lessons: [
    {
      id: "u11-div-mod",
      unitId: "u11-expressoes",
      title: "Divisão inteira e resto em C",
      explanation:
        "Nas expressões avaliadas pelo gdb, a divisão inteira de C/C++ sempre trunca em direção a zero: -7 / 2 resulta em -3, nunca -4. O resto a % b mantém o sinal do dividendo a, garantindo a / b * b + a % b == a.",
      helpKeys: [],
      outputHelpKeys: ["div-c"],
      commands: ["p -7 / 2", "p -7 % 3", "p a / b", "p a % c"],
      example: {
        programId: "formats-demo",
        setup: ["break 10", "run"],
        steps: [
          { cmd: "p a / b", note: "-7 / 2 trunca para zero e vale -3." },
          { cmd: "p a % c", note: "-7 % 3 mantém o sinal de -7 e vale -1." },
        ],
      },
      exercises: [
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "int a = -7, b = 2, c = 3;"],
          "p a / b",
          "print",
          "-3",
          "Em C/C++, -7 / 2 trunca em direção a zero e resulta em -3.",
        ),
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "int a = -7, b = 2, c = 3;"],
          "p a % c",
          "print",
          "-1",
          "-7 = (-2)*3 + (-1), logo -7 % 3 = -1.",
        ),
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "int a = -7, b = 2, c = 3;"],
          "p -7 / 3",
          "print",
          "-2",
          "-7 / 3 trunca em direção a zero e resulta em -2.",
        ),
      ],
      practiceKinds: [],
      practiceOutputKinds: ["expressao"],
    },
    {
      id: "u11-casts",
      unitId: "u11-expressoes",
      title: "Casts, promoções e sem sinal",
      explanation:
        "Casts para tipos sem sinal fazem volta modular na largura do tipo destino: (unsigned)-1 vale 4294967295 e (unsigned short)-1 vale 65535. Já tipos menores que int, como unsigned char, sofrem promoção inteira para int com sinal antes de somar ou subtrair.",
      helpKeys: [],
      outputHelpKeys: ["casts"],
      commands: ["p (unsigned)-1", "p (unsigned short)-1", "p uc - 1"],
      example: {
        programId: "formats-demo",
        setup: ["break 10", "run"],
        steps: [
          { cmd: "p (unsigned)-1", note: "Volta em 32 bits sem sinal: 4294967295." },
          { cmd: "p (unsigned short)-1", note: "Volta em 16 bits sem sinal: 65535." },
          { cmd: "p uc - 1", note: "unsigned char 0 é promovido para int, logo 0 - 1 = -1." },
        ],
      },
      exercises: [
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "int neg = -1; unsigned char uc = 0;"],
          "p (unsigned)-1",
          "print",
          "4294967295",
          "(unsigned)-1 envolve para 2^32 - 1 = 4294967295.",
        ),
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "unsigned char uc = 0;"],
          "p (unsigned short)-1",
          "print",
          "65535",
          "(unsigned short)-1 envolve para 2^16 - 1 = 65535.",
        ),
        outEx(
          "formats-demo",
          10,
          ["Breakpoint 1, main () at formats.cpp:10", "unsigned char uc = 0;"],
          "p uc - 1",
          "print",
          "-1",
          "unsigned char é promovido a int antes da subtração, resultando em -1.",
        ),
      ],
      practiceKinds: [],
      practiceOutputKinds: ["expressao"],
    },
  ],
};
