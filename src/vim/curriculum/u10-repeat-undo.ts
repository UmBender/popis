import { eEx, p, type Unit } from "./shared";

// Unit 10: Repetir e desfazer
export const U10_REPEAT_UNDO: Unit = {
  id: "u10-repeat-undo",
  number: 10,
  title: "Repetir e desfazer",
  lessons: [
    {
      id: "edit-dot",
      unitId: "u10-repeat-undo",
      title: "Repetir a última mudança: .",
      explanation:
        "O ponto . repete a última mudança inteira, incluindo o texto inserido. Quando precisa fazer a mesma edição em várias linhas, faça uma vez, mova com j e aperte .",
      helpKeys: ["."],
      commands: ["."],
      example: {
        kind: "edit",
        lines: ["int a;", "int b;"],
        start: p(0, 0),
        keys: "ciwlong long<Esc>j0.",
        after: ["long long a;", "long long b;"],
      },
      exercises: [
        eEx(
          ["int a;", "int b;"],
          p(0, 0),
          ["long long a;", "long long b;"],
          "ciwlong long<Esc>j0.",
        ),
        eEx(["a[0] = 1", "a[1] = 2"], p(0, 0), ["a[0] = 1;", "a[1] = 2;"], "A;<Esc>j."),
        eEx(["x = 1;", "y = 1;"], p(0, 4), ["x = 0;", "y = 0;"], "r0j."),
      ],
      practice: { drill: "edit", kinds: ["change-type", "append-semicolon"] },
    },
    {
      id: "edit-undo",
      unitId: "u10-repeat-undo",
      title: "Desfazer e refazer: u e <C-r>",
      explanation:
        "u desfaz a última mudança inteira (uma inserção até o Esc conta como um passo) e <C-r> refaz o que u desfez. Errar um comando nunca é problema: um u devolve o código intacto.",
      helpKeys: ["u", "<C-r>"],
      commands: ["u", "<C-r>"],
      example: {
        kind: "edit",
        lines: ["int n;", "cin >> n;"],
        start: p(0, 0),
        keys: "ddu",
        after: ["int n;", "cin >> n;"],
      },
      exercises: [
        eEx(["int n;", "cin >> n;"], p(0, 0), ["int n;", "cin >> n;"], "ddu"),
        eEx(["int a = 1;"], p(0, 8), ["int a = 2;"], "r2u<C-r>"),
        eEx(["int x;", "int y;"], p(0, 0), ["int y;"], "ddu<C-r>"),
      ],
      practice: { drill: "edit", kinds: ["delete-line", "replace-digit"] },
    },
  ],
};
