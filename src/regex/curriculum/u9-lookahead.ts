import { casarEx, lerEx, type RegexUnit } from "./shared";

export const U9_LOOKAHEAD: RegexUnit = {
  id: "u9-lookahead",
  number: 9,
  title: "Lookahead",
  lessons: [
    {
      id: "u9-lookahead-pos",
      title: "Lookahead positivo (?= )",
      explanation:
        "No Python, (?=...) verifica o que vem logo depois sem consumir esses caracteres no casamento. Isso permite destacar ou casar um prefixo só quando ele é seguido de um sufixo específico. Esse recurso não existe no grep -E.",
      dialect: "python",
      tokens: [
        { syntax: "(?=...)", desc: "lookahead positivo: exige padrão à frente sem consumir" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["time=120ms", "time=3s", "mem=64ms"],
        steps: [
          {
            pattern: "\\d+(?=ms)",
            note: "Casa apenas os dígitos que são seguidos de 'ms', sem incluir 'ms'.",
          },
          {
            pattern: "[a-z]+(?==\\d)",
            note: "Casa o nome da chave só quando seguida de '=dígito'.",
          },
        ],
      },
      exercises: [
        casarEx(
          "u9-la-pos-1",
          "python",
          "search",
          "Casa números seguidos de 'ms' (usando lookahead positivo para não consumir 'ms').",
          ["120ms", "5ms", "t=40ms"],
          ["120s", "120", "ms"],
          "\\d+(?=ms)",
          "(?=ms) confere 'ms' logo após os dígitos sem incluí-lo no trecho casado.",
        ),
        casarEx(
          "u9-la-pos-2",
          "python",
          "search",
          "Casa 'case' somente quando seguido de espaço e um dígito.",
          ["case 1", "case 42", "run case 7"],
          ["case a", "case:", "cases"],
          "case(?= \\d)",
          "(?= \\d) verifica espaço e dígito à frente.",
        ),
        lerEx(
          "u9-la-pos-3",
          "python",
          "search",
          "foo(?=\\d)",
          ["foo1", "foo99", "foo", "fooa", "barfoo2"],
          "foo(?=\\d) casa 'foo' apenas quando o caractere seguinte é um dígito.",
        ),
      ],
      practiceKinds: ["casar", "ler"],
      practiceDialect: "python",
    },
    {
      id: "u9-lookahead-neg",
      title: "Lookahead negativo (?! ) e quando evitar",
      explanation:
        "O lookahead negativo (?!...) exige que o padrão à frente não ocorra naquela posição. Aviso: na maioria das vezes não vale a pena usar lookahead em prova, porque grep -v ou dois testes simples em Python são mais legíveis e menos propensos a erro. Guarde (?!...) só para quando você realmente precisa de uma única regex.",
      dialect: "python",
      tokens: [
        { syntax: "(?!...)", desc: "lookahead negativo: proíbe padrão à frente" },
        { syntax: "grep -v", desc: "alternativa mais clara no terminal" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["caso 1: AC", "caso 2: WA", "caso 3: TLE"],
        steps: [
          {
            pattern: "^caso \\d+: (?!AC$)",
            note: "Rejeita linhas cujo veredito seja exatamente AC.",
          },
          { pattern: "^(?!#).+$", note: "Casa linhas não vazias que não começam com '#'." },
        ],
      },
      exercises: [
        casarEx(
          "u9-la-neg-1",
          "python",
          "search",
          "Casa linhas que começam com 'caso N: ' e cujo veredito não é 'AC'.",
          ["caso 2: WA", "caso 3: TLE", "caso 9: RTE"],
          ["caso 1: AC", "caso 5: AC", "teste 2: WA"],
          "^caso \\d+: (?!AC$)",
          "(?!AC$) descarta AC; no terminal, grep -v 'AC$' seria ainda mais simples.",
        ),
        casarEx(
          "u9-la-neg-2",
          "python",
          "search",
          "Casa 'sol' que não seja seguido de '.bak'.",
          ["sol.cpp", "sol.py", "sol"],
          ["sol.bak", "my sol.bak ok", "abc"],
          "sol(?!\\.bak)",
          "(?!\\.bak) impede casar quando vem '.bak' logo depois.",
        ),
        lerEx(
          "u9-la-neg-3",
          "python",
          "search",
          "^(?!//).+$",
          ["int x = 1;", "// comentario", "return 0;", "//", ""],
          "Rejeita linhas iniciadas por '//' e também linhas vazias (por causa de .+$).",
        ),
      ],
      practiceKinds: ["casar", "ler"],
      practiceDialect: "python",
    },
  ],
};
