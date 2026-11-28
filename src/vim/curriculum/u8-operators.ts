import { eEx, p, type Unit } from "./shared";

// Unit 8: Operadores
export const U8_OPERATORS: Unit = {
  id: "u8-operators",
  number: 8,
  title: "Operadores",
  lessons: [
    {
      id: "edit-operators",
      unitId: "u8-operators",
      title: "Operadores com movimento: d, c e y",
      explanation:
        "Operadores se combinam com qualquer movimento: d apaga, c apaga e entra em inserção e y copia. Assim dw apaga uma palavra, dt; apaga até o ponto e vírgula e cw troca a palavra.",
      helpKeys: ["d", "c", "y"],
      commands: ["dw", "cw", "yw", "dt;"],
      example: {
        kind: "edit",
        lines: ["int tmp = 0;"],
        start: p(0, 4),
        keys: "cwans<Esc>",
        after: ["int ans = 0;"],
      },
      exercises: [
        eEx(["int old = 0;"], p(0, 4), ["int val = 0;"], "cwval<Esc>"),
        eEx(["int tmp x = 0;"], p(0, 4), ["int x = 0;"], "dw"),
        eEx(["cout << a + b;"], p(0, 8), ["cout << ;"], "dt;"),
      ],
      practice: { drill: "edit", kinds: ["delete-word", "change-word", "delete-to-char"] },
    },
    {
      id: "edit-line-ops",
      unitId: "u8-operators",
      title: "Agir na linha inteira: dd, cc, yy e Y",
      explanation:
        "Dobrar o operador age na linha inteira: dd apaga a linha, cc troca o conteúdo dela e yy (ou Y) copia a linha inteira. Comum para apagar um print de debug ou duplicar uma linha.",
      helpKeys: ["dd", "Y"],
      commands: ["dd", "cc", "yy", "Y"],
      example: {
        kind: "edit",
        lines: ["int n;", "cerr << n;", "cout << n;"],
        start: p(1, 0),
        keys: "dd",
        after: ["int n;", "cout << n;"],
      },
      exercises: [
        eEx(["int n;", "cerr << n;", "cout << n;"], p(1, 2), ["int n;", "cout << n;"], "dd"),
        eEx(["int a = 1;", "int b = 2;"], p(0, 0), ["int b = 2;"], "dd"),
        eEx(["int n;", "int m;"], p(0, 0), ["int n;", "int n;", "int m;"], "yyp"),
      ],
      practice: { drill: "edit", kinds: ["delete-line", "duplicate-line"] },
    },
    {
      id: "edit-char-ops",
      unitId: "u8-operators",
      title: "Trocar ou apagar caractere: x, r e ~",
      explanation:
        "x apaga o caractere sob o cursor, r{c} substitui esse caractere por {c} sem sair do modo normal e ~ inverte maiúscula e minúscula. Ótimo para corrigir um sinal ou dígito.",
      helpKeys: ["x", "r{c}", "~"],
      commands: ["x", "X", "r{c}", "~"],
      example: {
        kind: "edit",
        lines: ["if (a < b) ans = 1;"],
        start: p(0, 6),
        keys: "r>",
        after: ["if (a > b) ans = 1;"],
      },
      exercises: [
        eEx(["int x = 0;"], p(0, 8), ["int x = 1;"], "r1"),
        eEx(["int x = a + b;"], p(0, 10), ["int x = a - b;"], "r-"),
        eEx(["int x = 10;;"], p(0, 11), ["int x = 10;"], "x"),
      ],
      practice: { drill: "edit", kinds: ["replace-digit", "change-operator"] },
    },
    {
      id: "edit-paste",
      unitId: "u8-operators",
      title: "Colar texto: p e P",
      explanation:
        "p cola o último texto copiado ou apagado depois do cursor (ou na linha abaixo, se for uma linha inteira) e P cola antes. Combinar ddp troca duas linhas de lugar instantaneamente.",
      helpKeys: ["p"],
      commands: ["p", "P", "ddp"],
      example: {
        kind: "edit",
        lines: ["ans = mid;", "hi = mid - 1;"],
        start: p(0, 0),
        keys: "ddp",
        after: ["hi = mid - 1;", "ans = mid;"],
      },
      exercises: [
        eEx(["int a = 1;", "int b = 2;"], p(0, 0), ["int b = 2;", "int a = 1;"], "ddp"),
        eEx(["cin >> n;", "cout << n;"], p(0, 0), ["cin >> n;", "cin >> n;", "cout << n;"], "yyp"),
        eEx(["a = 1;", "b = 2;"], p(0, 0), ["b = 2;", "a = 1;"], "ddp"),
      ],
      practice: { drill: "edit", kinds: ["swap-lines", "duplicate-line"] },
    },
  ],
};
