import { casarEx, extrairEx, type RegexUnit } from "./shared";

export const U5_GRUPOS: RegexUnit = {
  id: "u5-grupos",
  number: 5,
  title: "Grupos",
  lessons: [
    {
      id: "u5-alt-group",
      title: "Grupos ( ) e alternância |",
      explanation:
        "A barra vertical | escolhe entre alternativas, e tem precedência mais baixa que tudo ao redor. Parênteses ( ) delimitam onde a alternância começa e termina, e também permitem aplicar quantificadores a um bloco inteiro. Sem parênteses, ^WA|TLE$ significaria '^WA' ou 'TLE$'.",
      dialect: "python",
      tokens: [
        { syntax: "a|b", desc: "casa a ou b" },
        { syntax: "(a|b)", desc: "agrupa a alternância" },
        { syntax: "(ab)+", desc: "repete a sequência inteira" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["WA", "TLE", "WA extra", "pre TLE"],
        steps: [
          { pattern: "^WA|TLE$", note: "Sem grupo, ^ prende só WA e $ prende só TLE." },
          { pattern: "^(WA|TLE)$", note: "Com parênteses, ^ e $ valem para as duas opções." },
        ],
      },
      exercises: [
        casarEx(
          "u5-alt-1",
          "python",
          "search",
          "Casa linhas de falha exatas: 'WA', 'TLE' ou 'RTE' (linha inteira).",
          ["WA", "TLE", "RTE"],
          ["WA!", "AC", "caso TLE"],
          "^(WA|TLE|RTE)$",
          "Parênteses aplicam ^ e $ às três alternativas.",
        ),
        casarEx(
          "u5-alt-2",
          "python",
          "search",
          "Casa arquivos terminados em '.in' ou '.out'.",
          ["1.in", "teste.out", "a.in"],
          ["1.in.bak", "teste.txt", "1ain"],
          "\\.(in|out)$",
          "Escape o ponto e agrupe (in|out) antes de $.",
        ),
        casarEx(
          "u5-alt-3",
          "python",
          "search",
          "Casa a palavra 'ok' repetida duas ou mais vezes separadas por espaço (linha inteira).",
          ["ok ok", "ok ok ok", "ok  ok"],
          ["ok", "ok ok!", "okok"],
          "^ok( +ok)+$",
          "( +ok)+ repete espaço seguido de ok uma ou mais vezes.",
        ),
      ],
      practiceKinds: ["casar"],
      practiceDialect: "python",
    },
    {
      id: "u5-capture",
      title: "Grupo de captura e group(1)",
      explanation:
        "Cada par de parênteses ( ) cria um grupo de captura numerado a partir de 1 da esquerda para a direita. Em Python, m.group(1) devolve exatamente o trecho casado pelo primeiro grupo. Isso permite extrair números e campos direto de linhas mal formatadas.",
      dialect: "python",
      tokens: [
        { syntax: "(...)", desc: "cria grupo de captura numerado" },
        { syntax: "group(1)", desc: "texto capturado pelo primeiro grupo" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["Case #3: 17", "Case #12: -40", "Case #9: 0"],
        steps: [
          {
            pattern: "Case #\\d+: -?\\d+",
            note: "Casa a linha inteira, mas não isola a resposta.",
          },
          {
            pattern: "Case #\\d+: (-?\\d+)",
            note: "Colocar (-?\\d+) entre parênteses extrai só a resposta no grupo 1.",
          },
        ],
      },
      exercises: [
        extrairEx(
          "u5-cap-1",
          "python",
          "Extraia no grupo 1 o valor após 'ans='.",
          [
            { line: "caso 1 ans=42 ok", expected: "42" },
            { line: "caso 2 ans=-7 ok", expected: "-7" },
            { line: "ans=0", expected: "0" },
          ],
          "ans=(-?\\d+)",
          "Deixe 'ans=' fora dos parênteses para o grupo 1 guardar só o número.",
          "ans=(-?[0-9]+)",
        ),
        extrairEx(
          "u5-cap-2",
          "python",
          "Extraia no grupo 1 o número do caso em 'Case #N: ...'.",
          [
            { line: "Case #3: 17", expected: "3" },
            { line: "Case #12: 405", expected: "12" },
            { line: "Case #99: 0", expected: "99" },
          ],
          "Case #(\\d+):",
          "Os parênteses em (\\d+) capturam apenas o número após #.",
          "Case #([0-9]+):",
        ),
        extrairEx(
          "u5-cap-3",
          "python",
          "Extraia no grupo 1 o tempo em ms de 'time=Nms'.",
          [
            { line: "run=1 time=84ms", expected: "84" },
            { line: "run=2 time=1205ms", expected: "1205" },
            { line: "time=5ms ok", expected: "5" },
          ],
          "time=(\\d+)ms",
          "Colocar 'ms' fora do grupo devolve só os dígitos.",
          "time=([0-9]+)ms",
        ),
      ],
      practiceKinds: ["extrair"],
      practiceDialect: "python",
    },
    {
      id: "u5-non-capturing",
      title: "Grupo sem captura (?: )",
      explanation:
        "Quando você precisa agrupar uma alternância antes do dado que quer extrair, um parêntese comum rouba o índice do grupo 1. Usar (?:...) no Python agrupa sem numerar o grupo. Assim o valor desejado continua acessível diretamente em group(1).",
      dialect: "python",
      tokens: [{ syntax: "(?:...)", desc: "agrupa sem criar grupo de captura (Python re)" }],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["Case 3: 17", "Test 12: 405"],
        steps: [
          { pattern: "(Case|Test) \\d+: (\\d+)", note: "Aqui o grupo 1 seria 'Case', não '17'." },
          {
            pattern: "(?:Case|Test) \\d+: (\\d+)",
            note: "Com (?:...), '17' passa a ser o grupo 1.",
          },
        ],
      },
      exercises: [
        extrairEx(
          "u5-nc-1",
          "python",
          "Extraia no grupo 1 o número após 'Case' ou 'Teste'.",
          [
            { line: "Case 3", expected: "3" },
            { line: "Teste 12", expected: "12" },
            { line: "Case 45", expected: "45" },
          ],
          "(?:Case|Teste) (\\d+)",
          "(?:Case|Teste) agrupa o prefixo sem ocupar o grupo 1.",
        ),
        extrairEx(
          "u5-nc-2",
          "python",
          "Extraia no grupo 1 a porta após 'http://' ou 'https://'.",
          [
            { line: "http://host:8080", expected: "8080" },
            { line: "https://host:443", expected: "443" },
            { line: "http://host:80", expected: "80" },
          ],
          "(?:http|https)://host:(\\d+)",
          "(?:http|https) agrupa o protocolo sem roubar o grupo 1 da porta.",
        ),
        extrairEx(
          "u5-nc-3",
          "python",
          "Extraia no grupo 1 o código numérico após 'WA:' ou 'TLE:'.",
          [
            { line: "WA:14", expected: "14" },
            { line: "TLE:200", expected: "200" },
            { line: "WA:3", expected: "3" },
          ],
          "(?:WA|TLE):(\\d+)",
          "(?:WA|TLE) evita deslocar o número para o grupo 2.",
        ),
      ],
      practiceKinds: ["extrair"],
      practiceDialect: "python",
    },
  ],
};
