import { casarEx, extrairEx, type RegexUnit } from "./shared";

export const U7_TERMINAL: RegexUnit = {
  id: "u7-terminal",
  number: 7,
  title: "No terminal",
  lessons: [
    {
      id: "u7-grep-flags",
      title: "grep -E, -v, -n, -c, -o",
      explanation:
        "Com grep -E você filtra linhas usando ERE; -v inverte (mostra as que não casam), -n imprime o número da linha, -c conta quantas casaram e -o imprime apenas o trecho casado. Em prova, combinar grep -Ev '^$' ou grep -Eo '[0-9]+' limpa saídas em segundos.",
      dialect: "ere",
      tokens: [
        { syntax: "grep -E", desc: "ativa ERE (parênteses, +, ?, | sem barra)" },
        { syntax: "-v / -n / -c / -o", desc: "inverter / numerar / contar / só trecho" },
      ],
      example: {
        dialect: "ere",
        mode: "search",
        lines: ["Teste 1: OK", "Teste 2: WA", "", "Teste 3: TLE"],
        steps: [
          { pattern: "OK$", note: "grep -Ev 'OK$' descartaria os aprovados." },
          {
            pattern: "^[[:space:]]*$",
            note: "grep -Ev '^[[:space:]]*$' remove linhas em branco.",
          },
          { pattern: "(WA|TLE)$", note: "grep -En '(WA|TLE)$' lista e numera só as falhas." },
        ],
      },
      exercises: [
        casarEx(
          "u7-flags-1",
          "ere",
          "search",
          "Escreva o padrão de grep -E (para usar com -v depois) que casa apenas linhas em branco.",
          ["", " ", "   "],
          ["Teste 1: OK", "a", "0"],
          "^[[:space:]]*$",
          "Com -v, grep -Ev '^[[:space:]]*$' filtra fora as linhas vazias.",
          "^\\s*$",
        ),
        casarEx(
          "u7-flags-2",
          "ere",
          "search",
          "Escreva o padrão de grep -E que casa linhas de comentário C++ (começam com '//', com espaços opcionais antes).",
          ["// debug", "  // todo", "//x"],
          ["int x = 1; // ok", "a/b", "/ comentario"],
          "^[[:space:]]*//",
          "Ancorar em ^ com espaços opcionais pega apenas linhas inteiramente comentadas.",
          "^\\s*//",
        ),
        casarEx(
          "u7-flags-3",
          "ere",
          "search",
          "Escreva o padrão de grep -E que casa linhas com 'OK' ou 'AC' no fim.",
          ["Teste 1: OK", "caso 4: AC", "OK"],
          ["Teste 2: WA", "OK!", "AC no inicio"],
          "(OK|AC)$",
          "(OK|AC)$ prende a alternância ao fim da linha.",
        ),
      ],
      practiceKinds: ["casar"],
      practiceDialect: "ere",
    },
    {
      id: "u7-first-fail",
      title: "Achar o primeiro teste que falhou",
      explanation:
        "Num stress test ou log de juiz com centenas de casos, grep -En '(WA|TLE|RTE)' -m 1 mostra logo o primeiro erro e sua linha. Você também pode filtrar a saída do diff procurando linhas que começam com '< ' ou '> '. Tudo em dialeto grep -E, sem \\d.",
      dialect: "ere",
      tokens: [
        { syntax: "-m 1", desc: "para no primeiro casamento encontrado" },
        { syntax: "^[<>] ", desc: "linhas divergentes no diff tradicional" },
      ],
      example: {
        dialect: "ere",
        mode: "search",
        lines: ["caso 1: AC", "caso 2: AC", "caso 3: WA", "caso 4: TLE"],
        steps: [
          { pattern: "WA|TLE|RTE", note: "Encontra qualquer veredito de erro no log." },
          {
            pattern: "^caso [0-9]+: (WA|TLE|RTE)$",
            note: "Garante o formato exato do log do stress test.",
          },
        ],
      },
      exercises: [
        casarEx(
          "u7-fail-1",
          "ere",
          "search",
          "No grep -E, casa linhas de falha 'caso N: WA', 'TLE' ou 'RTE'.",
          ["caso 3: WA", "caso 14: TLE", "caso 7: RTE"],
          ["caso 1: AC", "caso 2: OK", "caso 3: WAA"],
          "^caso [0-9]+: (WA|TLE|RTE)$",
          "Em ERE use [0-9]+ no lugar de \\d+.",
          "^caso \\d+: (WA|TLE|RTE)$",
        ),
        casarEx(
          "u7-fail-2",
          "ere",
          "search",
          "No grep -E, casa linhas de diferença do diff tradicional ('< ' ou '> ' com conteúdo).",
          ["< 42", "> 17", "< ans=5"],
          ["---", "3c3", "< ", "a< 42"],
          "^[<>] .+$",
          "^[<>] ancora o marcador e .+ exige conteúdo após o espaço.",
        ),
        extrairEx(
          "u7-fail-3",
          "ere",
          "No dialeto ERE, extraia no grupo 1 a seed da linha de falha 'FAIL seed=N'.",
          [
            { line: "FAIL seed=7", expected: "7" },
            { line: "FAIL seed=420", expected: "420" },
            { line: "OK seed=5", expected: null },
          ],
          "FAIL seed=([0-9]+)",
          "Incluir FAIL antes de seed= ignora as linhas que passaram.",
          "FAIL seed=(\\d+)",
        ),
      ],
      practiceKinds: ["casar", "extrair"],
      practiceDialect: "ere",
    },
  ],
};
