import type { Rng } from "../../core/rng";
import { T_CHAR, T_INT, T_SHORT, arrayType, pointerType, structType } from "../memory";
import type { Draft, GdbOutLevel } from "./shared";

export function genArray(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const len = rng.int(4, 5);
    const elems = Array.from({ length: len }, () => rng.int(1, 9));
    const full = rng.int(0, 1) === 0;
    const initStr = elems.join(", ");
    if (full) {
      return {
        body: [`int a[${String(len)}] = {${initStr}};`],
        locals: [{ name: "a", value: `int[${String(len)}]` }],
        command: "p a",
        reason:
          "Um array de int é impresso entre chaves com elementos separados por vírgula e espaço.",
        vars: [{ name: "a", type: arrayType(T_INT, len), value: elems }],
      };
    }
    const start = rng.int(1, len - 2);
    const count = rng.int(2, len - start);
    return {
      body: [`int a[${String(len)}] = {${initStr}};`],
      locals: [{ name: "a", value: `{${initStr}}` }],
      command: `p a[${String(start)}]@${String(count)}`,
      reason: `O operador @ imprime ${String(count)} elementos consecutivos a partir de a[${String(start)}].`,
      vars: [{ name: "a", type: arrayType(T_INT, len), value: elems }],
    };
  }

  if (level === 2) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      const elems = Array.from({ length: 5 }, () => rng.int(1, 15));
      const start = rng.int(1, 2);
      const count = rng.int(2, 3);
      return {
        body: [`int a[5] = {${elems.join(", ")}};`, `int* ptr = &a[${String(start)}];`],
        locals: [
          { name: "a", value: `{${elems.join(", ")}}` },
          { name: "ptr", value: `&a[${String(start)}]` },
        ],
        command: `p *ptr@${String(count)}`,
        reason: `*ptr@${String(count)} lê ${String(count)} elementos consecutivos a partir do endereço apontado por ptr.`,
        vars: [
          { name: "a", type: arrayType(T_INT, 5), value: elems },
          { name: "ptr", type: pointerType(T_INT), value: { ref: "a", index: start } },
        ],
      };
    }
    const repLen = rng.int(11, 16);
    const val = rng.pick([0, 1, 5, 7]);
    const body =
      val === 0
        ? [`int a[${String(repLen)}] = {0};`]
        : [
            `int a[${String(repLen)}];`,
            `for (int i = 0; i < ${String(repLen)}; ++i) a[i] = ${String(val)};`,
          ];
    return {
      body,
      locals: [{ name: "a", value: `${String(repLen)}× ${String(val)}` }],
      command: "p a",
      reason: `Com mais de 10 elementos iguais seguidos (${String(repLen)}), o gdb compacta usando <repeats ${String(repLen)} times>.`,
      vars: [
        {
          name: "a",
          type: arrayType(T_INT, repLen),
          value: Array.from({ length: repLen }, () => val),
        },
      ],
    };
  }

  // Level 3: mixed <repeats> OR p/x on array slice
  const sub = rng.int(0, 1);
  if (sub === 0) {
    const head = rng.int(1, 9);
    const midVal = rng.int(1, 9);
    const tail = rng.int(1, 9);
    const headAdj = head === midVal ? (head % 9) + 1 : head;
    const tailAdj = tail === midVal ? (tail % 9) + 1 : tail;
    const repCount = rng.int(11, 14);
    const total = repCount + 2;
    const elems = [headAdj, ...Array.from({ length: repCount }, () => midVal), tailAdj];
    return {
      body: [
        `int a[${String(total)}];`,
        `a[0] = ${String(headAdj)};`,
        `for (int i = 1; i <= ${String(repCount)}; ++i) a[i] = ${String(midVal)};`,
        `a[${String(total - 1)}] = ${String(tailAdj)};`,
      ],
      locals: [{ name: "a", value: `int[${String(total)}]` }],
      command: "p a",
      reason: `Apenas a sequência com mais de 10 elementos iguais (${String(repCount)}× ${String(midVal)}) é compactada em <repeats>.`,
      vars: [{ name: "a", type: arrayType(T_INT, total), value: elems }],
    };
  }
  const elems = Array.from({ length: 4 }, () => rng.pick([10, 15, 16, 20, 31, 32, 42]));
  const start = rng.int(0, 1);
  return {
    body: [`int a[4] = {${elems.join(", ")}};`],
    locals: [{ name: "a", value: `{${elems.join(", ")}}` }],
    command: `p/x a[${String(start)}]@3`,
    reason: "p/x formata cada elemento da fatia em hexadecimal sem zeros à esquerda.",
    vars: [{ name: "a", type: arrayType(T_INT, 4), value: elems }],
  };
}

export function genString(rng: Rng, level: GdbOutLevel): Draft {
  const words = ["abc", "gdb", "pop", "xyz", "ok", "hi", "cp"];
  if (level === 1) {
    const word = rng.pick(words);
    const extraZeros = rng.int(1, 3); // total trailing zeros = extraZeros; last one stripped!
    const len = word.length + extraZeros;
    const bytes = [
      ...Array.from(word, (c) => c.charCodeAt(0)),
      ...Array.from({ length: extraZeros }, () => 0),
    ];
    return {
      body: [`char s[${String(len)}] = "${word}";`],
      locals: [{ name: "s", value: `char[${String(len)}]` }],
      command: "p s",
      reason: `O gdb omite apenas o último '\\0' do char[${String(len)}] e imprime os demais como \\000.`,
      vars: [{ name: "s", type: arrayType(T_CHAR, len), value: bytes }],
    };
  }

  if (level === 2) {
    const sub = rng.int(0, 1);
    if (sub === 0) {
      const word = rng.pick(["abc", "hi", "cp"]);
      const len = rng.int(8, 10);
      const bytes = [
        ...Array.from(word, (c) => c.charCodeAt(0)),
        ...Array.from({ length: len - word.length }, () => 0),
      ];
      return {
        body: [`char s[${String(len)}] = "${word}";`],
        locals: [{ name: "s", value: `char[${String(len)}]` }],
        command: "p s",
        reason: `Como restam ${String(len - word.length - 1)} zeros após remover o terminador (<= 10), todos aparecem como \\000 dentro das aspas.`,
        vars: [{ name: "s", type: arrayType(T_CHAR, len), value: bytes }],
      };
    }
    const esc = rng.pick([
      { cpp: "a\\nb", bytes: [97, 10, 98, 0] },
      { cpp: "x\\ty", bytes: [120, 9, 121, 0] },
      { cpp: "a\\\\b", bytes: [97, 92, 98, 0] },
    ]);
    return {
      body: [`char s[4] = "${esc.cpp}";`],
      locals: [{ name: "s", value: "char[4]" }],
      command: "p s",
      reason:
        "O '\\0' final é omitido e caracteres de controle aparecem com escape C dentro das aspas.",
      vars: [{ name: "s", type: arrayType(T_CHAR, 4), value: esc.bytes }],
    };
  }

  // Level 3: char array with <repeats N times>
  const sub = rng.int(0, 1);
  if (sub === 0) {
    const word = rng.pick(["abc", "ok", "hi"]);
    const repZeros = rng.int(11, 14);
    const len = word.length + repZeros + 1; // +1 for trailing null stripped
    const bytes = [
      ...Array.from(word, (c) => c.charCodeAt(0)),
      ...Array.from({ length: repZeros + 1 }, () => 0),
    ];
    return {
      body: [`char s[${String(len)}] = "${word}";`],
      locals: [{ name: "s", value: `char[${String(len)}]` }],
      command: "p s",
      reason: `Descartado o '\\0' final, sobram ${String(repZeros)} bytes '\\000' (> 10), compactados como '\\000' <repeats ${String(repZeros)} times>.`,
      vars: [{ name: "s", type: arrayType(T_CHAR, len), value: bytes }],
    };
  }
  const ch = rng.pick(["a", "x", "z"]);
  const len = rng.int(11, 14);
  const bytes = Array.from({ length: len }, () => ch.charCodeAt(0));
  return {
    body: [`char s[${String(len)}];`, `for (int i = 0; i < ${String(len)}; ++i) s[i] = '${ch}';`],
    locals: [{ name: "s", value: `${String(len)}× '${ch}' (sem '\\0')` }],
    command: "p s",
    reason: `Sem '\\0' no final e com ${String(len)} (> 10) caracteres iguais, o gdb imprime '${ch}' <repeats ${String(len)} times>.`,
    vars: [{ name: "s", type: arrayType(T_CHAR, len), value: bytes }],
  };
}

export function genStruct(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const x = rng.int(1, 20);
    const y = rng.int(1, 20);
    const pt = structType("Pt", [
      { name: "x", type: T_INT },
      { name: "y", type: T_INT },
    ]);
    return {
      preMain: ["struct Pt { int x; int y; };"],
      body: [`Pt s{${String(x)}, ${String(y)}};`],
      locals: [{ name: "s", value: `Pt{${String(x)}, ${String(y)}}` }],
      command: "p s",
      reason: "O gdb imprime structs entre chaves com cada campo nomeado: {x = ..., y = ...}.",
      vars: [{ name: "s", type: pt, value: { x, y } }],
    };
  }

  if (level === 2) {
    const ch = rng.pick([
      { ch: "a", code: 97 },
      { ch: "b", code: 98 },
      { ch: "A", code: 65 },
      { ch: "Z", code: 90 },
    ]);
    const x = rng.int(2, 15);
    const y = rng.int(2, 15);
    const item = structType("Item", [
      { name: "c", type: T_CHAR },
      { name: "x", type: T_INT },
      { name: "y", type: T_INT },
    ]);
    const hex = rng.int(0, 1) === 1;
    return {
      preMain: ["struct Item { char c; int x; int y; };"],
      body: [`Item s{'${ch.ch}', ${String(x)}, ${String(y)}};`],
      locals: [{ name: "s", value: `Item{'${ch.ch}', ${String(x)}, ${String(y)}}` }],
      command: hex ? "p/x s" : "p s",
      reason: hex
        ? "p/x em uma struct aplica hexadecimal a cada campo (inclusive char)."
        : `Campos char dentro de struct continuam saindo como código + literal (${String(ch.code)} '${ch.ch}').`,
      vars: [{ name: "s", type: item, value: { c: ch.code, x, y } }],
    };
  }

  // Level 3: nested struct
  const tag = rng.pick([
    { ch: "A", code: 65 },
    { ch: "Z", code: 90 },
    { ch: "k", code: 107 },
  ]);
  const a = rng.int(1, 20);
  const b = rng.pick([
    { ch: "a", code: 97 },
    { ch: "m", code: 109 },
  ]);
  const val = rng.int(10, 99);
  const inner = structType("Inner", [
    { name: "a", type: T_SHORT },
    { name: "b", type: T_CHAR },
  ]);
  const outer = structType("Outer", [
    { name: "tag", type: T_CHAR },
    { name: "in", type: inner },
    { name: "val", type: T_INT },
  ]);
  return {
    preMain: [
      "struct Inner { short a; char b; };",
      "struct Outer { char tag; Inner in; int val; };",
    ],
    body: [`Outer o{'${tag.ch}', {${String(a)}, '${b.ch}'}, ${String(val)}};`],
    locals: [{ name: "o", value: "Outer aninhada" }],
    command: "p o",
    reason:
      "Structs aninhadas aparecem com chaves internas no campo correspondente: {tag = ..., in = {a = ..., b = ...}, val = ...}.",
    vars: [{ name: "o", type: outer, value: { tag: tag.code, in: { a, b: b.code }, val } }],
  };
}
