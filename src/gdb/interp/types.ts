// Integer rules of C on LP64, shared by the parser (static types) and the
// machine (values).
import {
  T_ULLONG,
  intInfo,
  isSignedType,
  sizeOf,
  type CType,
  type PrimitiveType,
} from "../memory";

export function isInteger(type: CType): type is PrimitiveType {
  return type.kind === "int" || type.kind === "bool";
}

export function isCharType(type: CType): boolean {
  return (
    type.kind === "int" &&
    (type.name === "char" || type.name === "signed char" || type.name === "unsigned char")
  );
}

export function sameType(a: CType, b: CType): boolean {
  switch (a.kind) {
    case "bool":
      return b.kind === "bool";
    case "int":
      return b.kind === "int" && a.name === b.name;
    case "pointer":
      return b.kind === "pointer" && sameType(a.to, b.to);
    case "array":
      return b.kind === "array" && a.length === b.length && sameType(a.elem, b.elem);
    case "struct":
      return b.kind === "struct" && a.name === b.name;
  }
}

export type IntType = Extract<PrimitiveType, { kind: "int" }>;

/** Integer promotion: `bool` and the types smaller than `int` become `int`. */
export function promote(type: PrimitiveType): IntType {
  if (type.kind === "int" && intInfo(type.name).rank >= intInfo("int").rank) return type;
  return { kind: "int", name: "int" };
}

/** The usual arithmetic conversions. */
export function commonType(a: PrimitiveType, b: PrimitiveType): PrimitiveType {
  const left = promote(a);
  const right = promote(b);
  const li = intInfo(left.name);
  const ri = intInfo(right.name);
  if (li.signed === ri.signed) return li.rank >= ri.rank ? left : right;
  const [unsigned, ui, signed, si] = li.signed ? [right, ri, left, li] : [left, li, right, ri];
  if (ui.rank >= si.rank) return unsigned;
  // The signed type has the higher rank: it wins only if it holds every value.
  return si.size > ui.size ? signed : T_ULLONG;
}

/** Converts a value to a scalar type, truncating bits like an assignment. */
export function convert(value: bigint, type: CType): bigint {
  if (type.kind === "bool") return value !== 0n ? 1n : 0n;
  const bits = sizeOf(type) * 8;
  return isSignedType(type) ? BigInt.asIntN(bits, value) : BigInt.asUintN(bits, value);
}

export function minValue(type: CType): bigint {
  return isSignedType(type) ? -(1n << BigInt(sizeOf(type) * 8 - 1)) : 0n;
}

export function maxValue(type: CType): bigint {
  const bits = BigInt(sizeOf(type) * 8);
  return (1n << (isSignedType(type) ? bits - 1n : bits)) - 1n;
}
