import { trocarEx, type RegexUnit } from "./shared";

export const U6_TROCAR: RegexUnit = {
  id: "u6-trocar",
  number: 6,
  title: "Trocar",
  lessons: [
    {
      id: "u6-re-sub",
      title: "re.sub com \\1 e \\g<1>",
      explanation:
        "No re.sub do Python, a troca pode referenciar grupos capturados com \\1, \\2 ou \\g<1>. A forma \\g<1> evita ambiguidade quando o texto logo após o grupo começa com dígito. Use strings raw r'\\1' no código Python para não escapar a barra duas vezes.",
      dialect: "python",
      tokens: [
        { syntax: "\\1", desc: "insere o texto capturado no grupo 1" },
        { syntax: "\\g<1>", desc: "forma explícita no Python re.sub (segura antes de dígitos)" },
      ],
      example: {
        dialect: "python",
        mode: "search",
        lines: ["n=10 k=25", "ans=7"],
        steps: [
          { pattern: "([a-z]+)=(\\d+)", note: "Grupo 1 pega o nome e grupo 2 pega o número." },
          {
            pattern: "([a-z]+)=(\\d+)",
            replacement: "\\2:\\1",
            note: "A troca \\2:\\1 inverte todos os pares da linha.",
          },
        ],
      },
      exercises: [
        trocarEx(
          "u6-sub-1",
          "python",
          "Troque 'Case #N:' por 'Caso N:'.",
          [
            { before: "Case #3: 17", after: "Caso 3: 17" },
            { before: "Case #12: 0", after: "Caso 12: 0" },
            { before: "Teste 4: OK", after: "Teste 4: OK" },
          ],
          "Case #(\\d+):",
          "Caso \\1:",
          "\\1 reaproveita o número capturado.",
        ),
        trocarEx(
          "u6-sub-2",
          "python",
          "Troque pares 'chave=valor' por 'valor:chave'.",
          [
            { before: "n=10", after: "10:n" },
            { before: "a=3 b=9", after: "3:a 9:b" },
            { before: "ok", after: "ok" },
          ],
          "([a-z]+)=(\\d+)",
          "\\2:\\1",
          "Dois grupos permitem trocar a ordem das partes.",
        ),
        trocarEx(
          "u6-sub-3",
          "python",
          "Adicione o sufixo '0' logo após o número de 'v=N' usando \\g<1>.",
          [
            { before: "v=5", after: "v=50" },
            { before: "v=12 ok", after: "v=120 ok" },
            { before: "x=5", after: "x=5" },
          ],
          "v=(\\d+)",
          "v=\\g<1>0",
          "\\g<1>0 evita a confusão com um grupo \\10 inexistente.",
        ),
      ],
      practiceKinds: ["trocar"],
      practiceDialect: "python",
    },
    {
      id: "u6-sed-e",
      title: "sed -E 's/…/…/g'",
      explanation:
        "No terminal, sed -E ativa regex estendida (ERE) e a flag g aplica a troca em todas as ocorrências da linha. Na substituição do sed, \\1 referencia o grupo 1 e & representa o trecho inteiro casado. Lembre que no sed -E você usa [0-9] em vez de \\d.",
      dialect: "ere",
      tokens: [
        { syntax: "\\1", desc: "texto do grupo 1 no sed -E" },
        { syntax: "&", desc: "trecho inteiro casado no sed -E" },
        { syntax: "s/.../.../g", desc: "substituição global em cada linha" },
      ],
      example: {
        dialect: "ere",
        mode: "search",
        lines: ["2026-11-25", "10   20    30"],
        steps: [
          {
            pattern: "([0-9]{4})-([0-9]{2})-([0-9]{2})",
            replacement: "\\3/\\2/\\1",
            note: "Reorganiza AAAA-MM-DD para DD/MM/AAAA.",
          },
          {
            pattern: " {2,}",
            replacement: " ",
            note: "Colapsa múltiplos espaços em um único espaço.",
          },
        ],
      },
      exercises: [
        trocarEx(
          "u6-sed-1",
          "ere",
          "No dialeto sed -E, remova espaços sobrando no fim da linha.",
          [
            { before: "int x = 1;  ", after: "int x = 1;" },
            { before: "  ok ", after: "  ok" },
            { before: "fim", after: "fim" },
          ],
          " +$",
          "",
          "Trocar ' +$' por vazio limpa espaços finais sem afetar a indentação.",
        ),
        trocarEx(
          "u6-sed-2",
          "ere",
          "No dialeto sed -E, envolva cada número inteiro com colchetes usando &.",
          [
            { before: "a=3 b=12", after: "a=[3] b=[12]" },
            { before: "caso 7", after: "caso [7]" },
            { before: "sem numeros", after: "sem numeros" },
          ],
          "[0-9]+",
          "[&]",
          "No sed -E, & substitui pelo trecho inteiro casado sem precisar de parênteses.",
        ),
        trocarEx(
          "u6-sed-3",
          "ere",
          "No dialeto sed -E, converta datas AAAA-MM-DD para DD/MM/AAAA.",
          [
            { before: "2026-11-25", after: "25/11/2026" },
            { before: "prova 2025-05-09", after: "prova 09/05/2025" },
            { before: "2026/11/25", after: "2026/11/25" },
          ],
          "([0-9]{4})-([0-9]{2})-([0-9]{2})",
          "\\3/\\2/\\1",
          "No sed -E, use [0-9] para dígitos e \\3/\\2/\\1 na troca.",
        ),
      ],
      practiceKinds: ["trocar"],
      practiceDialect: "ere",
    },
  ],
};
