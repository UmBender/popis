import { casarEx, lerEx, type RegexUnit } from "./shared";

export const U8_DIALETOS: RegexUnit = {
  id: "u8-dialetos",
  number: 8,
  title: "Dialetos",
  lessons: [
    {
      id: "u8-posix",
      title: "Python × grep -E: classes POSIX e \\d × [0-9]",
      explanation:
        "No grep -E (ERE do POSIX), atalhos do Python como \\d, \\w, \\s, \\b e (?:...) não existem. Em vez deles, use faixas explícitas como [0-9] ou classes POSIX dentro de colchetes duplos como [[:digit:]] e [[:space:]]. Esquecer os colchetes duplos é o erro mais comum no terminal.",
      dialect: "ere",
      tokens: [
        { syntax: "[[:digit:]]", desc: "dígito no grep -E (equivale a [0-9])" },
        { syntax: "[[:alpha:]]", desc: "letra ASCII no grep -E" },
        { syntax: "[[:space:]]", desc: "espaço ou tabulação no grep -E" },
      ],
      example: {
        dialect: "ere",
        mode: "search",
        lines: ["var_1 = 42", "9bad = 1", "ok = 7"],
        steps: [
          { pattern: "[[:digit:]]+", note: "[[:digit:]]+ substitui \\d+ no grep -E." },
          {
            pattern: "^[[:alpha:]_][[:alnum:]_]*[[:space:]]*=[[:space:]]*[[:digit:]]+$",
            note: "Reescreve toda a linha só com classes POSIX.",
          },
        ],
      },
      exercises: [
        casarEx(
          "u8-posix-1",
          "ere",
          "search",
          "Reescreva '^\\d+$' no dialeto grep -E usando [0-9] ou [[:digit:]].",
          ["0", "42", "905"],
          ["42a", "-5", ""],
          "^[[:digit:]]+$",
          "No grep -E, \\d não funciona; use [[:digit:]]+ ou [0-9]+.",
          "^\\d+$",
        ),
        casarEx(
          "u8-posix-2",
          "ere",
          "search",
          "No dialeto grep -E, casa palavras formadas apenas por letras ASCII.",
          ["Teste", "abc", "OK"],
          ["abc1", "a_b", "a b"],
          "^[[:alpha:]]+$",
          "[[:alpha:]] casa letras maiúsculas e minúsculas sem dígitos nem '_'.",
          "^[A-Za-z]+$",
        ),
        casarEx(
          "u8-posix-3",
          "ere",
          "search",
          "No dialeto grep -E, casa um identificador C++ completo (letra ou '_', seguido de alfanuméricos ou '_').",
          ["cnt_1", "_dp", "solveA"],
          ["1cnt", "cnt-1", "a b"],
          "^[[:alpha:]_][[:alnum:]_]*$",
          "[[:alnum:]_] substitui \\w no grep -E.",
          "^[A-Za-z_]\\w*$",
        ),
      ],
      practiceKinds: ["casar"],
      practiceDialect: "ere",
    },
    {
      id: "u8-bre",
      title: "BRE (grep sem -E)",
      explanation:
        "Sem -E, o grep usa BRE, onde +, ?, |, ( e ) são tratados como literais e precisam de barra invertida (\\+, \\(, \\|). Por isso, em prova passe sempre -E no grep e no sed para manter a mesma sintaxe limpa. Só quando você precisa buscar parênteses literais sem escapar é que BRE ajuda.",
      dialect: "ere",
      tokens: [
        { syntax: "grep -E", desc: "evita escapar \\+, \\?, \\(, \\) e \\|" },
        { syntax: "grep -F", desc: "busca texto fixo sem interpretar regex" },
      ],
      example: {
        dialect: "ere",
        mode: "search",
        lines: ["f(1)", "WA", "TLE", "g(2)"],
        steps: [
          { pattern: "(WA|TLE)", note: "Com -E, parênteses e | funcionam direto sem barras." },
          {
            pattern: "f\\([0-9]+\\)",
            note: "Com -E, parênteses literais levam escape \\( e \\).",
          },
        ],
      },
      exercises: [
        casarEx(
          "u8-bre-1",
          "ere",
          "search",
          "No dialeto grep -E, casa chamadas literais 'f(N)' com parênteses literais e um número inteiro.",
          ["f(1)", "f(42)", "x = f(0)"],
          ["f()", "f(a)", "f1"],
          "f\\([0-9]+\\)",
          "No grep -E, parênteses literais precisam de \\( e \\).",
        ),
        casarEx(
          "u8-bre-2",
          "ere",
          "search",
          "No dialeto grep -E, casa linhas que terminam com 'WA' ou 'RE' (sem barras extras no |).",
          ["caso 1: WA", "caso 2: RE", "WA"],
          ["caso 1: AC", "WA!", "RE: ok"],
          "(WA|RE)$",
          "Em ERE, (WA|RE) funciona sem escapar parênteses nem barra vertical.",
        ),
        lerEx(
          "u8-bre-3",
          "ere",
          "search",
          "^[0-9]+\\+[0-9]+$",
          ["1+2", "10+25", "1+2+3", "1a2", "+5"],
          "Em ERE, + repete dígitos e \\+ casa o sinal de soma literal.",
        ),
      ],
      practiceKinds: ["casar", "ler"],
      practiceDialect: "ere",
    },
  ],
};
