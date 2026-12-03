import type { Rng } from "../../core/rng";
import { T_BOOL, T_CHAR, T_INT, T_LLONG, T_SCHAR, T_SHORT, T_UCHAR, T_UINT } from "../memory";
import { cppCharLit, type Draft, type GdbOutLevel } from "./shared";

export function genFormato(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const sub = rng.int(0, 3);
    if (sub === 0) {
      const n = rng.pick([10, 15, 16, 26, 31, 42, 64, 100, 255, 258]);
      return {
        body: [`int n = ${String(n)};`],
        locals: [{ name: "n", value: String(n) }],
        command: "p/x n",
        reason: `/x imprime ${String(n)} em hexadecimal sem zeros à esquerda.`,
        vars: [{ name: "n", type: T_INT, value: n }],
      };
    }
    if (sub === 1) {
      const n = rng.pick([5, 6, 9, 10, 12, 13, 15, 18, 21, 32]);
      return {
        body: [`int n = ${String(n)};`],
        locals: [{ name: "n", value: String(n) }],
        command: "p/t n",
        reason: `/t imprime ${String(n)} em binário sem zeros à esquerda.`,
        vars: [{ name: "n", type: T_INT, value: n }],
      };
    }
    if (sub === 2) {
      const n = rng.pick([0, 8, 9, 10, 15, 16, 64, 65]);
      return {
        body: [`int n = ${String(n)};`],
        locals: [{ name: "n", value: String(n) }],
        command: "p/o n",
        reason:
          n === 0 ? "/o imprime 0 para zero." : `/o imprime ${String(n)} em octal com prefixo 0.`,
        vars: [{ name: "n", type: T_INT, value: n }],
      };
    }
    const flag = rng.pick([true, false]);
    const fmt = rng.pick(["", "/d", "/x"] as const);
    return {
      body: [`bool ok = ${flag ? "true" : "false"};`],
      locals: [{ name: "ok", value: flag ? "true" : "false" }],
      command: `p${fmt} ok`,
      reason:
        fmt === ""
          ? "bool sem formato imprime true ou false."
          : `Com ${fmt}, bool é exibido como inteiro de 1 byte (${flag ? "1" : "0"}).`,
      vars: [{ name: "ok", type: T_BOOL, value: flag }],
    };
  }

  if (level === 2) {
    const sub = rng.int(0, 3);
    if (sub === 0) {
      const neg = -rng.int(1, 16);
      return {
        body: [`int neg = ${String(neg)};`],
        locals: [{ name: "neg", value: String(neg) }],
        command: "p/x neg",
        reason:
          "int tem 4 bytes (32 bits): negativos em /x aparecem com 8 dígitos em complemento de dois.",
        vars: [{ name: "neg", type: T_INT, value: neg }],
      };
    }
    if (sub === 1) {
      const neg = -rng.int(1, 8);
      const fmt = rng.pick(["/x", "/u"] as const);
      return {
        body: [`short s = ${String(neg)};`],
        locals: [{ name: "s", value: String(neg) }],
        command: `p${fmt} s`,
        reason:
          "short tem 2 bytes (16 bits): complemento de dois em 16 bits (0xffff para -1, 65535 em /u).",
        vars: [{ name: "s", type: T_SHORT, value: neg }],
      };
    }
    if (sub === 2) {
      const neg = -rng.int(1, 8);
      const fmt = rng.pick(["/x", "/u", "/t"] as const);
      return {
        body: [`signed char sc = ${String(neg)};`],
        locals: [{ name: "sc", value: String(neg) }],
        command: `p${fmt} sc`,
        reason: "signed char tem 1 byte (8 bits): complemento de dois em 8 bits (256 + valor).",
        vars: [{ name: "sc", type: T_SCHAR, value: neg }],
      };
    }
    const neg = -rng.int(1, 5);
    return {
      body: [`int neg = ${String(neg)};`],
      locals: [{ name: "neg", value: String(neg) }],
      command: "p/u neg",
      reason: "/u reinterpreta os 32 bits de int como sem sinal: 2^32 + valor.",
      vars: [{ name: "neg", type: T_INT, value: neg }],
    };
  }

  // Level 3: 64-bit long long, unsigned char /d, or larger negative ints
  const sub = rng.int(0, 2);
  if (sub === 0) {
    const neg = -rng.int(1, 4);
    const fmt = rng.pick(["/x", "/u"] as const);
    return {
      body: [`long long ll = ${String(neg)}LL;`],
      locals: [{ name: "ll", value: `${String(neg)} (long long)` }],
      command: `p${fmt} ll`,
      reason:
        "long long tem 8 bytes (64 bits): complemento de dois com 16 dígitos hex ou 2^64 + valor.",
      vars: [{ name: "ll", type: T_LLONG, value: BigInt(neg) }],
    };
  }
  if (sub === 1) {
    const uc = rng.int(240, 255);
    return {
      body: [`unsigned char uc = ${String(uc)};`],
      locals: [{ name: "uc", value: `${String(uc)} (unsigned char)` }],
      command: "p/d uc",
      reason: "/d força leitura com sinal na largura de 1 byte (valor - 256).",
      vars: [{ name: "uc", type: T_UCHAR, value: uc }],
    };
  }
  const neg = -rng.pick([17, 32, 42, 64, 100]);
  return {
    body: [`int neg = ${String(neg)};`],
    locals: [{ name: "neg", value: String(neg) }],
    command: "p/x neg",
    reason: "Em 32 bits, p/x exibe 2^32 + valor em hexadecimal (8 dígitos).",
    vars: [{ name: "neg", type: T_INT, value: neg }],
  };
}

export function genChar(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const pool = [
      { ch: "A", code: 65 },
      { ch: "B", code: 66 },
      { ch: "C", code: 67 },
      { ch: "Z", code: 90 },
      { ch: "a", code: 97 },
      { ch: "b", code: 98 },
      { ch: "z", code: 122 },
      { ch: "0", code: 48 },
      { ch: "5", code: 53 },
      { ch: "9", code: 57 },
    ];
    const picked = rng.pick(pool);
    const sub = rng.int(0, 2);
    if (sub === 0) {
      return {
        body: [`char c = '${picked.ch}';`],
        locals: [{ name: "c", value: `'${picked.ch}' (ASCII ${String(picked.code)})` }],
        command: "p c",
        reason: `char é impresso como código numérico seguido do literal: ${String(picked.code)} '${picked.ch}'.`,
        vars: [{ name: "c", type: T_CHAR, value: picked.code }],
      };
    }
    if (sub === 1) {
      return {
        body: [`int code = ${String(picked.code)};`],
        locals: [{ name: "code", value: String(picked.code) }],
        command: "p/c code",
        reason: `/c interpreta o byte baixo como caractere ASCII (${String(picked.code)} = '${picked.ch}').`,
        vars: [{ name: "code", type: T_INT, value: picked.code }],
      };
    }
    const fmt = rng.pick(["/d", "/x"] as const);
    return {
      body: [`char c = '${picked.ch}';`],
      locals: [{ name: "c", value: `'${picked.ch}' (ASCII ${String(picked.code)})` }],
      command: `p${fmt} c`,
      reason: `Com ${fmt}, o gdb omite as aspas e imprime só o valor numérico do byte.`,
      vars: [{ name: "c", type: T_CHAR, value: picked.code }],
    };
  }

  if (level === 2) {
    const escapes = [
      { code: 10, desc: "quebra de linha (10, \\n)" },
      { code: 9, desc: "tabulação (9, \\t)" },
      { code: 0, desc: "byte nulo (0, \\000)" },
      { code: 39, desc: "aspa simples (39, \\')" },
      { code: 92, desc: "barra invertida (92, \\\\)" },
      { code: 34, desc: 'aspa dupla (34, ")' },
    ];
    const picked = rng.pick(escapes);
    return {
      body: [`char c = ${cppCharLit(picked.code)};`],
      locals: [{ name: "c", value: picked.desc }],
      command: "p c",
      reason: `O gdb escapa caracteres especiais em char: ${picked.desc}.`,
      vars: [{ name: "c", type: T_CHAR, value: picked.code }],
    };
  }

  // Level 3: negative char / unsigned char > 127 octal escapes
  const sub = rng.int(0, 1);
  if (sub === 0) {
    const val = -rng.int(1, 8);
    return {
      body: [`signed char sc = ${String(val)};`],
      locals: [{ name: "sc", value: String(val) }],
      command: "p sc",
      reason:
        "Em x86-64, signed char negativo imprime o número negativo seguido do octal de 3 dígitos do byte (256 + valor).",
      vars: [{ name: "sc", type: T_SCHAR, value: val }],
    };
  }
  const uc = rng.int(248, 255);
  return {
    body: [`unsigned char uc = ${String(uc)};`],
    locals: [{ name: "uc", value: String(uc) }],
    command: "p uc",
    reason:
      "unsigned char imprime o código positivo (0..255) seguido do escape octal de 3 dígitos para bytes >= 128.",
    vars: [{ name: "uc", type: T_UCHAR, value: uc }],
  };
}

export function genExpressao(rng: Rng, level: GdbOutLevel): Draft {
  if (level === 1) {
    const a = -rng.pick([5, 7, 9, 10, 11, 13, 14, 17, 19]);
    const b = rng.pick([2, 3, 4, 5]);
    const sub = rng.int(0, 2);
    if (sub === 0) {
      return {
        body: [`int a = ${String(a)}, b = ${String(b)};`],
        locals: [
          { name: "a", value: String(a) },
          { name: "b", value: String(b) },
        ],
        command: "p a / b",
        reason:
          "Em C/C++, a divisão inteira trunca em direção a zero (não arredonda para -infinito).",
        vars: [
          { name: "a", type: T_INT, value: a },
          { name: "b", type: T_INT, value: b },
        ],
      };
    }
    if (sub === 1) {
      return {
        body: [`int a = ${String(a)}, b = ${String(b)};`],
        locals: [
          { name: "a", value: String(a) },
          { name: "b", value: String(b) },
        ],
        command: "p a % b",
        reason:
          "Em C/C++, o resto a % b tem o mesmo sinal do dividendo a (a / b * b + a % b == a).",
        vars: [
          { name: "a", type: T_INT, value: a },
          { name: "b", type: T_INT, value: b },
        ],
      };
    }
    const pos = rng.pick([7, 10, 11, 13]);
    const negB = -rng.pick([3, 4, 5]);
    return {
      body: [`int a = ${String(pos)}, b = ${String(negB)};`],
      locals: [
        { name: "a", value: String(pos) },
        { name: "b", value: String(negB) },
      ],
      command: "p a % b",
      reason:
        "O sinal de a % b segue o dividendo a (positivo aqui), independente do sinal do divisor.",
      vars: [
        { name: "a", type: T_INT, value: pos },
        { name: "b", type: T_INT, value: negB },
      ],
    };
  }

  if (level === 2) {
    const sub = rng.int(0, 2);
    if (sub === 0) {
      const k = rng.int(1, 5);
      return {
        body: [`int x = -${String(k)};`],
        locals: [{ name: "x", value: `-${String(k)}` }],
        command: "p (unsigned)x",
        reason: "Converter para unsigned int (32 bits) faz volta módulo 2^32 (4294967296 - k).",
        vars: [{ name: "x", type: T_INT, value: -k }],
      };
    }
    if (sub === 1) {
      const k = rng.int(1, 5);
      return {
        body: [`int x = -${String(k)};`],
        locals: [{ name: "x", value: `-${String(k)}` }],
        command: "p (unsigned short)x",
        reason: "Converter para unsigned short (16 bits) faz volta módulo 65536 (65536 - k).",
        vars: [{ name: "x", type: T_INT, value: -k }],
      };
    }
    const v = rng.int(250, 255);
    return {
      body: [`int x = ${String(v)};`],
      locals: [{ name: "x", value: String(v) }],
      command: "p (signed char)x",
      reason:
        "Converter para signed char trunca para 8 bits com sinal (valor - 256) e imprime como char.",
      vars: [{ name: "x", type: T_INT, value: v }],
    };
  }

  // Level 3: C integer promotions
  const sub = rng.int(0, 2);
  if (sub === 0) {
    const k = rng.int(1, 5);
    return {
      body: [`unsigned char u = 0;`],
      locals: [{ name: "u", value: "0 (unsigned char)" }],
      command: `p u - ${String(k)}`,
      reason:
        "unsigned char é promovido para int (com sinal) antes da subtração, resultando em int negativo.",
      vars: [{ name: "u", type: T_UCHAR, value: 0 }],
    };
  }
  if (sub === 1) {
    const k = rng.int(1, 5);
    return {
      body: [`unsigned int u = 0;`],
      locals: [{ name: "u", value: "0 (unsigned int)" }],
      command: `p u - ${String(k)}`,
      reason:
        "unsigned int já tem largura de int: a subtração ocorre sem sinal e dá volta módulo 2^32.",
      vars: [{ name: "u", type: T_UINT, value: 0 }],
    };
  }
  const a = rng.int(150, 220);
  const b = rng.int(100, 150);
  return {
    body: [`unsigned char a = ${String(a)}, b = ${String(b)};`],
    locals: [
      { name: "a", value: `${String(a)} (unsigned char)` },
      { name: "b", value: `${String(b)} (unsigned char)` },
    ],
    command: "p a + b",
    reason:
      "Ambos os unsigned char são promovidos para int antes da soma, evitando overflow de 8 bits.",
    vars: [
      { name: "a", type: T_UCHAR, value: a },
      { name: "b", type: T_UCHAR, value: b },
    ],
  };
}
