import { eEx, p, type Unit } from "./shared";

// Unit 13: Linhas
export const U13_LINES: Unit = {
  id: "u13-lines",
  number: 13,
  title: "Linhas",
  lessons: [
    {
      id: "edit-indent-join",
      unitId: "u13-lines",
      title: "Indentar e juntar linhas: >>, <<, > e J",
      explanation:
        ">> indenta a linha, << tira recuo e o operador > aceita objetos como >i{ para indentar um bloco inteiro. J junta a linha atual com a próxima usando um espaço.",
      helpKeys: [">>", "<<", ">", "J"],
      commands: [">>", "<<", ">i{", "J"],
      example: {
        kind: "edit",
        lines: ["if (x > 0)", "    ans++;"],
        start: p(0, 0),
        keys: "J",
        after: ["if (x > 0) ans++;"],
      },
      exercises: [
        eEx(["if (ok)", "    break;"], p(0, 0), ["if (ok) break;"], "J"),
        eEx(
          ["for (int i = 0; i < n; i++) {", "sum += a[i];", "}"],
          p(1, 0),
          ["for (int i = 0; i < n; i++) {", "    sum += a[i];", "}"],
          ">i{",
        ),
        eEx(["    return 0;"], p(0, 0), ["return 0;"], "<lt><lt>"),
      ],
      practice: { drill: "edit", kinds: ["indent-block", "dedent-block", "join-lines"] },
    },
    {
      id: "edit-substitute",
      unitId: "u13-lines",
      title: "Substituir texto: :s, :%s e :noh",
      explanation:
        ":s/velho/novo/g troca na linha e :%s troca no arquivo inteiro; \\< e \\> casam palavras inteiras. :noh limpa o destaque da busca no Vim real.",
      helpKeys: [":s", ":%s", ":noh"],
      commands: [":s", ":%s", ":noh"],
      example: {
        kind: "edit",
        lines: ["cout << a << endl;", "cout << b << endl;"],
        start: p(0, 0),
        keys: ":%s/endl/'\\\\n'/g<CR>",
        after: ["cout << a << '\\n';", "cout << b << '\\n';"],
      },
      exercises: [
        eEx(
          ["cout << a << endl;", "cout << b << endl;"],
          p(0, 0),
          ["cout << a << '\\n';", "cout << b << '\\n';"],
          ":%s/endl/'\\\\n'/g<CR>",
        ),
        eEx(
          ["int x = 1;", "ans += x;"],
          p(0, 0),
          ["int val = 1;", "ans += val;"],
          ":%s/\\<lt>x\\>/val/g<CR>",
        ),
        eEx(["int a = b + b;"], p(0, 0), ["int a = c + c;"], ":s/b/c/g<CR>"),
      ],
      practice: {
        drill: "edit",
        kinds: ["rename-variable", "rename-in-function", "replace-endl"],
      },
    },
  ],
};
