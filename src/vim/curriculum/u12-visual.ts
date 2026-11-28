import { eEx, p, type Unit } from "./shared";

// Unit 12: Visual
export const U12_VISUAL: Unit = {
  id: "u12-visual",
  number: 12,
  title: "Visual",
  lessons: [
    {
      id: "edit-visual-modes",
      unitId: "u12-visual",
      title: "Modos visuais: v, V e <C-v>",
      explanation:
        "v seleciona caracteres, V seleciona linhas inteiras e <C-v> seleciona um bloco retangular de colunas. Qualquer movimento estende a seleção e operadores como d, y ou > agem sobre ela.",
      helpKeys: ["v", "V", "<C-v>"],
      commands: ["v", "V", "<C-v>"],
      example: {
        kind: "edit",
        lines: ["// a = 1;", "// b = 2;", "// c = 3;"],
        start: p(0, 0),
        keys: "<C-v>2j2ld",
        after: ["a = 1;", "b = 2;", "c = 3;"],
      },
      exercises: [
        eEx(
          ["// a = 1;", "// b = 2;", "// c = 3;"],
          p(0, 0),
          ["a = 1;", "b = 2;", "c = 3;"],
          "<C-v>2j2ld",
        ),
        eEx(["a = 1;", "b = 2;", "c = 3;"], p(0, 0), ["    a = 1;", "    b = 2;", "c = 3;"], "Vj>"),
        eEx(["int tmp = 1;"], p(0, 4), ["int  = 1;"], "v2ld"),
      ],
      practice: { drill: "edit", kinds: ["uncomment-block", "indent-lines"] },
    },
    {
      id: "edit-visual-reselect",
      unitId: "u12-visual",
      title: "Trocar ponta e reselecionar: o e gv",
      explanation:
        "No modo visual, o move o cursor para a outra ponta da seleção para ajustar o início sem recomeçar. No modo normal, gv seleciona novamente o último trecho visual.",
      helpKeys: ["vo", "gv"],
      commands: ["o", "gv"],
      example: {
        kind: "edit",
        lines: ["a = 1;", "b = 2;"],
        start: p(0, 0),
        keys: "Vj>gv>",
        after: ["        a = 1;", "        b = 2;"],
      },
      exercises: [
        eEx(["a = 1;", "b = 2;"], p(0, 0), ["        a = 1;", "        b = 2;"], "Vj>gv>"),
        eEx(["int x = 1;"], p(0, 3), ["x = 1;"], "vohhhd"),
        eEx(["    a = 1;", "    b = 2;"], p(0, 0), ["a = 1;", "b = 2;"], "Vj<lt>"),
      ],
      practice: { drill: "edit", kinds: ["indent-lines"] },
    },
    {
      id: "edit-visual-block",
      unitId: "u12-visual",
      title: "Inserir em bloco: <C-v>I, <C-v>A e <C-v>$A",
      explanation:
        "Com um bloco selecionado em <C-v>, I insere antes do bloco em todas as linhas ao apertar Esc, e A acrescenta depois (com $A, no fim de cada linha). Perfeito para comentar blocos ou pôr ; em várias linhas.",
      helpKeys: ["<C-v>I", "<C-v>A", "<C-v>$A"],
      commands: ["<C-v>I", "<C-v>A", "<C-v>$A"],
      example: {
        kind: "edit",
        lines: ["int a = 1", "int b = 2", "int c = 3"],
        start: p(0, 0),
        keys: "<C-v>2j$A;<Esc>",
        after: ["int a = 1;", "int b = 2;", "int c = 3;"],
      },
      exercises: [
        eEx(
          ["int a = 1", "int b = 2", "int c = 3"],
          p(0, 0),
          ["int a = 1;", "int b = 2;", "int c = 3;"],
          "<C-v>2j$A;<Esc>",
        ),
        eEx(
          ["a = 1;", "b = 2;", "c = 3;"],
          p(0, 0),
          ["// a = 1;", "// b = 2;", "// c = 3;"],
          "<C-v>2jI// <Esc>",
        ),
        eEx(["x = 1", "y = 2"], p(0, 0), ["x = 1;", "y = 2;"], "<C-v>j$A;<Esc>"),
      ],
      practice: { drill: "edit", kinds: ["comment-block", "append-semicolons"] },
    },
  ],
};
