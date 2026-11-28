import { eEx, p, type Unit } from "./shared";

// Unit 9: Objetos de texto
export const U9_TEXTOBJECTS: Unit = {
  id: "u9-textobjects",
  number: 9,
  title: "Objetos de texto",
  lessons: [
    {
      id: "edit-textobj-word",
      unitId: "u9-textobjects",
      title: "Palavra inteira: iw e aw",
      explanation:
        "iw seleciona a palavra sob o cursor de qualquer posição dentro dela, e aw inclui o espaço ao lado. Com ciw você troca um identificador sem precisar voltar ao início da palavra.",
      helpKeys: ["iw", "aw"],
      commands: ["ciw", "daw", "iw", "aw"],
      example: {
        kind: "edit",
        lines: ["int total = 0;"],
        start: p(0, 6),
        keys: "ciwsum<Esc>",
        after: ["int sum = 0;"],
      },
      exercises: [
        eEx(["int total = 0;"], p(0, 7), ["int ans = 0;"], "ciwans<Esc>"),
        eEx(["int unused x = 0;"], p(0, 7), ["int x = 0;"], "daw"),
        eEx(["long count = 1;"], p(0, 8), ["long cnt = 1;"], "ciwcnt<Esc>"),
      ],
      practice: { drill: "edit", kinds: ["change-word", "delete-word", "change-type"] },
    },
    {
      id: "edit-textobj-pairs",
      unitId: "u9-textobjects",
      title: "Delimitadores: i( a(, i[, i{ e i<",
      explanation:
        "Objetos de pares agem no conteúdo dentro (i) ou incluindo (a) parênteses, colchetes, chaves e sinais de menor/maior. ci( troca os argumentos de uma função e ci[ troca o índice de um vetor.",
      helpKeys: ["i(", "a(", "i[", "i{", "i<"],
      commands: ["ci(", "da(", "ci[", "ci{", "ci<"],
      example: {
        kind: "edit",
        lines: ["ans = max(a, b);"],
        start: p(0, 11),
        keys: "ci(x, y<Esc>",
        after: ["ans = max(x, y);"],
      },
      exercises: [
        eEx(["cout << a[mid];"], p(0, 11), ["cout << a[i];"], "ci[i<Esc>"),
        eEx(["vector<int> a(n);"], p(0, 8), ["vector<long long> a(n);"], "ci<lt>long long<Esc>"),
        eEx(["if (ok) { return 1; }"], p(0, 12), ["if (ok) { return 0; }"], "ci{ return 0; <Esc>"),
      ],
      practice: {
        drill: "edit",
        kinds: ["change-parens", "change-brackets", "change-braces"],
      },
    },
    {
      id: "edit-textobj-quotes",
      unitId: "u9-textobjects",
      title: "Aspas e crases: i\", i' e i`",
      explanation:
        'i", i\' e i` agem no texto dentro de aspas duplas, simples ou crases na linha atual. Mesmo com o cursor antes da abertura, ci" salta até as aspas e troca o conteúdo.',
      helpKeys: ['i"', "i'", "i`"],
      commands: ['ci"', "ci'", "ci`"],
      example: {
        kind: "edit",
        lines: ['cout << "YES";'],
        start: p(0, 10),
        keys: 'ci"NO<Esc>',
        after: ['cout << "NO";'],
      },
      exercises: [
        eEx(['cout << "YES";'], p(0, 10), ['cout << "NO";'], 'ci"NO<Esc>'),
        eEx(["char c = 'a';"], p(0, 10), ["char c = 'z';"], "ci'z<Esc>"),
        eEx(['string s = "ok";'], p(0, 13), ['string s = "no";'], 'ci"no<Esc>'),
      ],
      practice: { drill: "edit", kinds: ["change-quotes"] },
    },
  ],
};
