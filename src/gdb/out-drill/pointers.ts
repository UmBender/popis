import type { Rng } from "../../core/rng";
import {
  T_CHAR,
  T_INT,
  T_LLONG,
  T_SHORT,
  T_ULLONG,
  arrayType,
  pointerType,
  structType,
  type StructType,
} from "../memory";
import { hexLit, type Draft, type GdbOutLevel } from "./shared";

export function genPonteiro(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const elems = Array.from({ length: 4 }, () => rng.int(10, 50));
    const idx = rng.int(0, 2);
    const sub = rng.int(0, 2);
    const cmd = sub === 0 ? "p *p" : sub === 1 ? "p p[1]" : "whatis p";
    return {
      body: [`int a[4] = {${elems.join(", ")}};`, `int* p = &a[${String(idx)}];`],
      locals: [
        { name: "a", value: `{${elems.join(", ")}}` },
        { name: "p", value: `&a[${String(idx)}]` },
      ],
      command: cmd,
      reason:
        sub === 0
          ? `*p lê o int no endereço apontado por p (a[${String(idx)}]).`
          : sub === 1
            ? `p[1] equivale a *(p + 1), ou seja, a[${String(idx + 1)}].`
            : "whatis imprime o tipo estático da variável no formato type = int *.",
      vars: [
        { name: "a", type: arrayType(T_INT, 4), value: elems },
        { name: "p", type: pointerType(T_INT), value: { ref: "a", index: idx } },
      ],
    };
  }

  const nodeFields: { name: string; type: ReturnType<typeof pointerType> | typeof T_INT }[] = [];
  const node = structType("Node", nodeFields);
  nodeFields.push({ name: "val", type: T_INT }, { name: "next", type: pointerType(node) });

  const v1 = rng.int(1, 30);
  const v2 = rng.int(31, 60);

  if (level === 2) {
    const sub = rng.int(0, 2);
    const cmd = sub === 0 ? "p h->next->val" : sub === 1 ? "p *n1.next" : "p *h->next";
    return {
      preMain: ["struct Node { int val; Node* next; };"],
      body: [`Node n2{${String(v2)}, nullptr};`, `Node n1{${String(v1)}, &n2};`, "Node* h = &n1;"],
      locals: [
        { name: "n1", value: `{val = ${String(v1)}, next = &n2}` },
        { name: "n2", value: `{val = ${String(v2)}, next = nullptr}` },
        { name: "h", value: "&n1" },
      ],
      command: cmd,
      reason:
        sub === 0
          ? "h->next aponta para n2, então h->next->val vale n2.val."
          : "Desreferenciar o ponteiro para n2 imprime a struct n2 completa com next = 0x0.",
      vars: [
        { name: "n2", type: node, value: { val: v2, next: null } },
        { name: "n1", type: node, value: { val: v1, next: { ref: "n2" } } },
        { name: "h", type: pointerType(node), value: { ref: "n1" } },
      ],
    };
  }

  // Level 3: null dereference error, null pointer print, or struct with ADDR
  const sub = rng.int(0, 2);
  if (sub === 0) {
    return {
      preMain: ["struct Node { int val; Node* next; };"],
      body: ["Node* np = nullptr;"],
      locals: [{ name: "np", value: "nullptr (0x0)" }],
      command: "p *np",
      reason:
        "Desreferenciar um ponteiro nulo (0x0) gera o erro Cannot access memory at address 0x0.",
      vars: [{ name: "np", type: pointerType(node), value: null }],
    };
  }
  if (sub === 1) {
    return {
      preMain: ["struct Node { int val; Node* next; };"],
      body: ["Node* np = nullptr;"],
      locals: [{ name: "np", value: "nullptr" }],
      command: "p np",
      reason:
        "Imprimir um ponteiro no topo mostra o tipo entre parênteses seguido do endereço: (Node *) 0x0.",
      vars: [{ name: "np", type: pointerType(node), value: null }],
    };
  }
  return {
    preMain: ["struct Node { int val; Node* next; };"],
    body: [`Node n2{${String(v2)}, nullptr};`, `Node n1{${String(v1)}, &n2};`],
    locals: [
      { name: "n1", value: `{val = ${String(v1)}, next = &n2}` },
      { name: "n2", value: `{val = ${String(v2)}, next = nullptr}` },
    ],
    command: "p n1",
    reason:
      "Dentro de uma struct, o ponteiro não nulo imprime o endereço (aceita ADDR) sem o cast de tipo.",
    vars: [
      { name: "n2", type: node, value: { val: v2, next: null } },
      { name: "n1", type: node, value: { val: v1, next: { ref: "n2" } } },
    ],
  };
}

export function genSizeof(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const sub = rng.int(0, 2);
    if (sub === 0) {
      const choice = rng.pick([
        { cpp: "char", expr: "sizeof(char)", reason: "char ocupa 1 byte na ABI x86-64 LP64." },
        { cpp: "short", expr: "sizeof(short)", reason: "short ocupa 2 bytes na ABI x86-64 LP64." },
        { cpp: "int", expr: "sizeof(int)", reason: "int ocupa 4 bytes na ABI x86-64 LP64." },
        {
          cpp: "long",
          expr: "sizeof(long)",
          reason: "Na ABI LP64 (Linux x86-64), long ocupa 8 bytes.",
        },
        { cpp: "long long", expr: "sizeof(long long)", reason: "long long ocupa 8 bytes." },
        { cpp: "bool", expr: "sizeof(bool)", reason: "bool ocupa 1 byte." },
      ]);
      return {
        body: [`${choice.cpp} v = 0;`],
        locals: [],
        command: `p ${choice.expr}`,
        reason: choice.reason,
        vars: [{ name: "v", type: T_INT, value: 0 }],
      };
    }
    if (sub === 1) {
      const len = rng.int(3, 8);
      return {
        body: [`int a[${String(len)}] = {0};`],
        locals: [{ name: "a", value: `int[${String(len)}]` }],
        command: "p sizeof(a)",
        reason: `Array de ${String(len)} ints: ${String(len)} × 4 = ${String(len * 4)} bytes.`,
        vars: [
          { name: "a", type: arrayType(T_INT, len), value: Array.from({ length: len }, () => 0) },
        ],
      };
    }
    return {
      body: ["int x = 1;", "int* p = &x;"],
      locals: [{ name: "p", value: "int *" }],
      command: "p sizeof(p)",
      reason: "Todo ponteiro em x86-64 (LP64) ocupa 8 bytes.",
      vars: [
        { name: "x", type: T_INT, value: 1 },
        { name: "p", type: pointerType(T_INT), value: { ref: "x" } },
      ],
    };
  }

  if (level === 2) {
    const layouts: readonly {
      readonly decl: string;
      readonly st: StructType;
      readonly reason: string;
    }[] = [
      {
        decl: "struct P { char c; int x; long long y; };",
        st: structType("P", [
          { name: "c", type: T_CHAR },
          { name: "x", type: T_INT },
          { name: "y", type: T_LLONG },
        ]),
        reason:
          "c em 0 (1B), 3B de padding, x em 4 (4B), y em 8 (8B): total 16 bytes (alinhamento 8).",
      },
      {
        decl: "struct P { char c; int x; };",
        st: structType("P", [
          { name: "c", type: T_CHAR },
          { name: "x", type: T_INT },
        ]),
        reason: "c em 0 (1B), 3B de padding para alinhar int em 4, x em 4 (4B): total 8 bytes.",
      },
      {
        decl: "struct P { int x; char c; };",
        st: structType("P", [
          { name: "x", type: T_INT },
          { name: "c", type: T_CHAR },
        ]),
        reason:
          "x em 0 (4B), c em 4 (1B), mais 3B de tail padding para múltiplo do alinhamento 4: total 8 bytes.",
      },
      {
        decl: "struct P { char a; short b; char c; };",
        st: structType("P", [
          { name: "a", type: T_CHAR },
          { name: "b", type: T_SHORT },
          { name: "c", type: T_CHAR },
        ]),
        reason:
          "a em 0, 1B padding, b em 2 (2B), c em 4, 1B tail padding para múltiplo de 2: total 6 bytes.",
      },
      {
        decl: "struct P { char a; long long b; char c; };",
        st: structType("P", [
          { name: "a", type: T_CHAR },
          { name: "b", type: T_LLONG },
          { name: "c", type: T_CHAR },
        ]),
        reason:
          "a em 0, 7B padding, b em 8 (8B), c em 16, 7B tail padding para múltiplo de 8: total 24 bytes.",
      },
    ];
    const picked = rng.pick(layouts);
    return {
      preMain: [picked.decl],
      body: ["P p{};"],
      locals: [],
      command: "p sizeof(P)",
      reason: picked.reason,
      vars: [{ name: "p", type: picked.st, value: {} }],
      extraTypes: [picked.st],
    };
  }

  // Level 3: nested struct, Node with pointer, or array of padded structs
  const sub = rng.int(0, 2);
  if (sub === 0) {
    const inner = structType("In", [
      { name: "a", type: T_SHORT },
      { name: "b", type: T_CHAR },
    ]);
    const outer = structType("Out", [
      { name: "tag", type: T_CHAR },
      { name: "in", type: inner },
      { name: "val", type: T_INT },
    ]);
    return {
      preMain: ["struct In { short a; char b; };", "struct Out { char tag; In in; int val; };"],
      body: ["Out o{};"],
      locals: [],
      command: "p sizeof(Out)",
      reason:
        "In tem tamanho 4 e alinhamento 2: tag em 0, 1B padding, in em 2..5, 2B padding, val em 8..11 -> total 12 bytes.",
      vars: [{ name: "o", type: outer, value: {} }],
      extraTypes: [inner, outer],
    };
  }
  if (sub === 1) {
    const node = structType("Node", [
      { name: "val", type: T_INT },
      { name: "next", type: pointerType(T_INT) },
    ]);
    return {
      preMain: ["struct Node { int val; int* next; };"],
      body: ["Node nd{};"],
      locals: [],
      command: "p sizeof(Node)",
      reason:
        "val em 0 (4B), 4B de padding para alinhar o ponteiro de 8B em 8, next em 8..15 -> total 16 bytes.",
      vars: [{ name: "nd", type: node, value: {} }],
      extraTypes: [node],
    };
  }
  const len = rng.int(2, 4);
  const pair = structType("Pair", [
    { name: "c", type: T_CHAR },
    { name: "x", type: T_INT },
  ]);
  return {
    preMain: ["struct Pair { char c; int x; };"],
    body: [`Pair a[${String(len)}]{};`],
    locals: [],
    command: "p sizeof(a)",
    reason: `Cada Pair ocupa 8 bytes (com 3B de padding); ${String(len)} elementos ocupam ${String(len * 8)} bytes.`,
    vars: [{ name: "a", type: arrayType(pair, len), value: [] }],
    extraTypes: [pair],
  };
}

export function genMemoria(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const sub = rng.int(0, 2);
    if (sub === 0) {
      const n = rng.pick([258, 513, 0x04030201, 0x12345678, 0x00010203, 0x0a0b0c0d]);
      const lit = n > 1000 ? hexLit(n) : String(n);
      return {
        body: [`int n = ${lit};`],
        locals: [{ name: "n", value: lit }],
        command: "x/4xb &n",
        reason:
          "x86-64 é little-endian: x/4xb imprime 4 bytes com 2 dígitos hex cada, do byte menos significativo ao mais significativo.",
        vars: [{ name: "n", type: T_INT, value: n }],
      };
    }
    if (sub === 1) {
      const elems = Array.from({ length: 4 }, () => rng.int(1, 20));
      const count = rng.int(3, 4);
      return {
        body: [`int a[4] = {${elems.join(", ")}};`],
        locals: [{ name: "a", value: `{${elems.join(", ")}}` }],
        command: `x/${String(count)}dw a`,
        reason: `x/${String(count)}dw lê ${String(count)} palavras de 4 bytes (w) como inteiros com sinal (d).`,
        vars: [{ name: "a", type: arrayType(T_INT, 4), value: elems }],
      };
    }
    const word = rng.pick(["abc", "gdb", "ok", "cp"]);
    return {
      body: [`char s[8] = "${word}";`],
      locals: [{ name: "s", value: `char[8] = "${word}"` }],
      command: "x/s s",
      reason: "x/s lê bytes a partir do endereço até o primeiro '\\0' e imprime como string C.",
      vars: [{ name: "s", type: arrayType(T_CHAR, 8), value: word }],
    };
  }

  if (level === 2) {
    const sub = rng.int(0, 2);
    if (sub === 0) {
      const n = rng.pick([0x12345678, 0x01020304, 0x00ab00cd, 0x11223344]);
      return {
        body: [`int n = ${hexLit(n)};`],
        locals: [{ name: "n", value: hexLit(n) }],
        command: "x/2xh &n",
        reason:
          "x/2xh lê 2 halfwords de 2 bytes (h) em little-endian: metade baixa primeiro, depois metade alta.",
        vars: [{ name: "n", type: T_INT, value: n }],
      };
    }
    if (sub === 1) {
      const fmt = rng.pick(["ub", "db"] as const);
      return {
        body: ["int neg = -1;"],
        locals: [{ name: "neg", value: "-1 (0xffffffff)" }],
        command: `x/4${fmt} &neg`,
        reason:
          fmt === "ub"
            ? "-1 em complemento de dois tem todos os 4 bytes iguais a 0xff (255 sem sinal)."
            : "-1 em complemento de dois tem todos os 4 bytes iguais a 0xff (-1 com sinal em 1 byte).",
        vars: [{ name: "neg", type: T_INT, value: -1 }],
      };
    }
    const word = rng.pick(["abc", "xyz", "gdb"]);
    return {
      body: [`char s[4] = "${word}";`],
      locals: [{ name: "s", value: `"${word}"` }],
      command: "x/4cb s",
      reason:
        "x/4cb lê 4 bytes individuais como caracteres (código + literal, incluindo o terminador 0 '\\000').",
      vars: [{ name: "s", type: arrayType(T_CHAR, 4), value: word }],
    };
  }

  // Level 3: x/4tb, x/1xg, x/1uw
  const sub = rng.int(0, 2);
  if (sub === 0) {
    const n = rng.pick([258, 5, 10, 257]);
    return {
      body: [`int n = ${String(n)};`],
      locals: [{ name: "n", value: String(n) }],
      command: "x/4tb &n",
      reason:
        "x/4tb imprime cada um dos 4 bytes em binário com 8 bits (preenchidos com zeros à esquerda), em little-endian.",
      vars: [{ name: "n", type: T_INT, value: n }],
    };
  }
  if (sub === 1) {
    const ull = rng.pick([0x0102030405060708n, 0x0011223344556677n, 0x0000000000000102n]);
    const lit = `0x${ull.toString(16)}ULL`;
    return {
      body: [`unsigned long long v = ${lit};`],
      locals: [{ name: "v", value: lit }],
      command: "x/1xg &v",
      reason: "x/1xg lê 1 giant word de 8 bytes (g) em hexadecimal preenchido com 16 dígitos.",
      vars: [{ name: "v", type: T_ULLONG, value: ull }],
    };
  }
  const neg = -rng.int(1, 3);
  return {
    body: [`int neg = ${String(neg)};`],
    locals: [{ name: "neg", value: String(neg) }],
    command: "x/1uw &neg",
    reason: "x/1uw lê 1 word de 4 bytes (w) como inteiro sem sinal (2^32 + valor).",
    vars: [{ name: "neg", type: T_INT, value: neg }],
  };
}
