import { casarEx, type RegexUnit } from "./shared";

export const U1_LITERAIS: RegexUnit = {
  id: "u1-literais",
  number: 1,
  title: "Literais",
  lessons: [
    {
      id: "u1-literal",
      title: "Caracteres literais",
      explanation:
        "Uma regex simples busca a sequência exata de caracteres em qualquer trecho da linha. Maiúsculas e minúsculas são tratadas como letras diferentes por padrão. Isso já resolve a maioria das buscas rápidas por um veredito num log de saída.",
      dialect: "python",
      tokens: [
        { syntax: "WA", desc: "casa o texto literal WA em qualquer lugar da linha" },
        { syntax: "Case #", desc: "espaços e símbolos comuns também são literais" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["caso 1: AC", "caso 2: WA", "caso 3: wa", "caso 4: WA (linha 2)"],
        steps: [
          { pattern: "W", note: "Busca a letra W maiúscula nas linhas." },
          { pattern: "WA", note: "Casa apenas as linhas que contêm WA exato." },
          { pattern: ": WA", note: "Incluir contexto estreita ainda mais o casamento." },
        ],
      },
      exercises: [
        casarEx(
          "u1-literal-1",
          "python",
          "search",
          "Casa todas as linhas que contêm WA em maiúsculas.",
          ["caso 2: WA", "WA no teste 7", "status=WA"],
          ["caso 1: AC", "caso 3: wa", "caso 4: TLE"],
          "WA",
          "Texto literal diferencia maiúsculas de minúsculas.",
        ),
        casarEx(
          "u1-literal-2",
          "python",
          "search",
          "Casa as linhas que contêm o cabeçalho 'Case #'.",
          ["Case #1: 42", "Case #12: 0", "saida Case #9: 5"],
          ["Case 1: 42", "case #1: 42", "Teste #1: 42"],
          "Case #",
          "Espaço e # são caracteres literais na regex.",
        ),
        casarEx(
          "u1-literal-3",
          "python",
          "search",
          "Casa apenas as linhas que reportam TLE.",
          ["caso 3: TLE", "caso 8: TLE", "TLE no teste 5"],
          ["caso 3: AC", "caso 8: WA", "caso 5: tle"],
          "TLE",
          "Escreva TLE exatamente em maiúsculas.",
        ),
      ],
      practiceKinds: ["casar"],
      practiceDialect: "python",
    },
    {
      id: "u1-dot-escape",
      title: "Ponto . e escape \\.",
      explanation:
        "O ponto sem escape casa qualquer caractere da linha, não apenas o ponto final. Para exigir um ponto literal em decimais ou nomes de arquivo, escape com barra invertida. O mesmo vale para outros metacaracteres como colchetes e sinais de soma.",
      dialect: "python",
      tokens: [
        { syntax: ".", desc: "casa qualquer caractere da linha" },
        { syntax: "\\.", desc: "casa apenas o caractere ponto literal" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["sol.cpp", "sol_cpp", "solXcpp", "main.cpp"],
        steps: [
          { pattern: "sol.cpp", note: "Sem escape, . casa também _ e X." },
          { pattern: "sol\\.cpp", note: "Com \\., apenas o ponto literal casa." },
        ],
      },
      exercises: [
        casarEx(
          "u1-dot-1",
          "python",
          "search",
          "Casa nomes terminados com a extensão literal '.cpp'.",
          ["sol.cpp", "brute.cpp", "gen.cpp"],
          ["sol_cpp", "solacpp", "sol.hpp"],
          "\\.cpp",
          "Escape o ponto com \\. para não aceitar sol_cpp.",
        ),
        casarEx(
          "u1-dot-2",
          "python",
          "search",
          "Casa '3.14' com ponto literal, rejeitando '3a14'.",
          ["pi=3.14", "3.14", "val 3.14 ok"],
          ["pi=3a14", "3-14", "314"],
          "3\\.14",
          "Sem escape, 3.14 casaria também 3a14 e 3-14.",
        ),
        casarEx(
          "u1-dot-3",
          "python",
          "search",
          "Casa versões no formato 'v1.' seguido de qualquer caractere único.",
          ["v1.0", "v1.a", "v1.9"],
          ["v1a0", "v1.", "v2.0"],
          "v1\\..",
          "O primeiro ponto é literal (\\.) e o segundo (.) casa qualquer caractere.",
        ),
      ],
      practiceKinds: ["casar"],
      practiceDialect: "python",
    },
  ],
};
