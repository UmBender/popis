import { outEx, type GdbUnit } from "./shared";

// Unit 13: Structs e ponteiros (T26 AC-8)
export const U13_STRUCTS: GdbUnit = {
  id: "u13-structs",
  number: 13,
  title: "Structs e ponteiros",
  lessons: [
    {
      id: "u13-structs-ptrs",
      unitId: "u13-structs",
      title: "Structs, *p e p->next->val",
      explanation:
        "O gdb imprime structs com os nomes dos campos entre chaves, preservando a formatação de cada tipo (inclusive char). Com ponteiros, você pode encadear * e -> diretamente na expressão, como p *h->next ou p h->next->val.",
      helpKeys: [],
      outputHelpKeys: ["struct-ptr"],
      commands: ["p sm", "p *h", "p h->next->val", "p *h->next"],
      example: {
        programId: "structs-demo",
        setup: ["break 10", "run"],
        steps: [
          { cmd: "p sm", note: "Campos nomeados com char no formato código + literal." },
          { cmd: "p h->next->val", note: "Navega pelos ponteiros até o campo val de n2." },
          { cmd: "p *h->next", note: "Imprime a struct n2 completa com next = 0x0." },
        ],
      },
      exercises: [
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Small sm{'a', 7, 9};"],
          "p sm",
          "print",
          "{c = 97 'a', x = 7, y = 9}",
          "Structs aparecem com cada campo nomeado e char no formato 97 'a'.",
        ),
        outEx(
          "structs-demo",
          10,
          [
            "Breakpoint 1, main () at structs.cpp:10",
            "Node n2{20, nullptr}; Node n1{10, &n2}; Node* h = &n1;",
          ],
          "p h->next->val",
          "print",
          "20",
          "h aponta para n1, h->next aponta para n2 e n2.val vale 20.",
        ),
        outEx(
          "structs-demo",
          10,
          [
            "Breakpoint 1, main () at structs.cpp:10",
            "Node n2{20, nullptr}; Node n1{10, &n2}; Node* h = &n1;",
          ],
          "p *h->next",
          "print",
          "{val = 20, next = 0x0}",
          "*h->next desreferencia o ponteiro para n2, cujo campo next é nulo (0x0).",
        ),
      ],
      practiceKinds: [],
      practiceOutputKinds: ["struct", "ponteiro"],
    },
    {
      id: "u13-whatis-ptype",
      unitId: "u13-structs",
      title: "Tipos com whatis e ptype",
      explanation:
        "O comando whatis mostra o tipo resumido de uma expressão no formato type = ..., útil para distinguir arrays (int [5]) de ponteiros (int *). Já ptype expande a definição completa de structs com seus campos.",
      helpKeys: [],
      outputHelpKeys: ["whatis", "ptype"],
      commands: ["whatis h", "whatis sm", "ptype sm"],
      example: {
        programId: "structs-demo",
        setup: ["break 10", "run"],
        steps: [
          { cmd: "whatis h", note: "Mostra o tipo ponteiro: type = Node *." },
          { cmd: "whatis sm", note: "Para struct, whatis mostra só o nome: type = Small." },
          { cmd: "ptype sm", note: "ptype lista cada campo declarado dentro de struct Small." },
        ],
      },
      exercises: [
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Node* h = &n1;"],
          "whatis h",
          "whatis",
          "type = Node *",
          "whatis imprime type = seguido do tipo estático da variável.",
        ),
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Small sm{'a', 7, 9};"],
          "whatis sm",
          "whatis",
          "type = Small",
          "whatis não expande os campos da struct, mostrando apenas type = Small.",
        ),
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Node n1{10, &n2};"],
          "whatis n1.val",
          "whatis",
          "type = int",
          "O campo val de Node tem tipo int.",
        ),
      ],
      practiceKinds: [],
      practiceOutputKinds: ["struct", "ponteiro"],
    },
    {
      id: "u13-nullptr",
      unitId: "u13-structs",
      title: "Ponteiro nulo e erro de acesso",
      explanation:
        "Imprimir um ponteiro diretamente mostra o tipo entre parênteses e o endereço, como (Node *) 0x0 para nulo; dentro de structs aparece só 0x0 ou o endereço (aceito aqui como ADDR). Desreferenciar 0x0 produz o erro Cannot access memory at address 0x0.",
      helpKeys: [],
      outputHelpKeys: ["nullptr"],
      commands: ["p np", "p n1", "p *np"],
      example: {
        programId: "structs-demo",
        setup: ["break 10", "run"],
        steps: [
          { cmd: "p np", note: "Ponteiro nulo no topo: (Node *) 0x0." },
          {
            cmd: "p n1",
            note: "Dentro da struct, o ponteiro não nulo aparece mascarado como ADDR.",
          },
          { cmd: "p *np", note: "Desreferenciar 0x0 dispara o erro de acesso à memória." },
        ],
      },
      exercises: [
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Node* np = nullptr;"],
          "p np",
          "print",
          "(Node *) 0x0",
          "No topo, um ponteiro nulo é impresso com o cast de tipo: (Node *) 0x0.",
        ),
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Node* np = nullptr;"],
          "p *np",
          "error",
          "Cannot access memory at address 0x0",
          "Ler do endereço 0x0 falha com Cannot access memory at address 0x0.",
        ),
        outEx(
          "structs-demo",
          10,
          ["Breakpoint 1, main () at structs.cpp:10", "Node n1{10, &n2};"],
          "p n1",
          "print",
          "{val = 10, next = ADDR}",
          "Em structs, ponteiros não nulos aparecem como endereço (use ADDR).",
        ),
      ],
      practiceKinds: [],
      practiceOutputKinds: ["ponteiro"],
    },
  ],
};
