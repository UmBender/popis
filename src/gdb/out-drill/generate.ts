import { createRng, deriveSeed } from "../../core/rng";
import { evalGdbCommand } from "../format";
import { buildMemoryState } from "../memory";
import { genArray, genString, genStruct } from "./aggregates";
import { genMemoria, genPonteiro, genSizeof } from "./pointers";
import {
  GDB_OUT_KINDS,
  type Draft,
  type GdbOutKind,
  type GdbOutLevel,
  type GdbOutputItem,
} from "./shared";
import { genChar, genExpressao, genFormato } from "./values";

function buildItem(
  seed: number,
  index: number,
  level: GdbOutLevel,
  kind: GdbOutKind,
  draft: Draft,
): GdbOutputItem {
  const state = buildMemoryState(draft.vars, draft.extraTypes);
  const res = evalGdbCommand(draft.command, state);
  if (!res.ok) {
    throw new Error(`generator produced invalid command "${draft.command}": ${res.error}`);
  }

  const lines: string[] = [];
  if (draft.preMain !== undefined) {
    for (const l of draft.preMain) lines.push(l);
  }
  lines.push("int main() {");
  for (const l of draft.body) lines.push(`  ${l}`);
  lines.push("  int done = 0;");
  lines.push("  return done;");
  lines.push("}");

  // Stop on `return done;` so every local declared above is initialized and live under -O0.
  const stopLine = lines.length - 1;

  return {
    seed,
    index,
    level,
    kind,
    kc: `gdb.out.${kind}`,
    file: draft.file ?? "sol.cpp",
    lines,
    stopLine,
    locals: draft.locals,
    command: draft.command,
    commandKind: res.kind,
    canonical: res.output,
    reason: draft.reason,
    state,
  };
}

export function generateOutputItem(
  seed: number,
  index: number,
  level: GdbOutLevel,
  kinds: readonly GdbOutKind[],
): GdbOutputItem {
  const pool = kinds.length > 0 ? kinds : GDB_OUT_KINDS;
  const itemSeed = deriveSeed(seed, index);
  const rng = createRng(itemSeed);
  const kind = rng.pick(pool);

  let draft: Draft;
  switch (kind) {
    case "formato":
      draft = genFormato(rng, level);
      break;
    case "char":
      draft = genChar(rng, level);
      break;
    case "expressao":
      draft = genExpressao(rng, level);
      break;
    case "array":
      draft = genArray(rng, level);
      break;
    case "string":
      draft = genString(rng, level);
      break;
    case "struct":
      draft = genStruct(rng, level);
      break;
    case "ponteiro":
      draft = genPonteiro(rng, level);
      break;
    case "sizeof":
      draft = genSizeof(rng, level);
      break;
    case "memoria":
      draft = genMemoria(rng, level);
      break;
  }

  return buildItem(itemSeed, index, level, kind, draft);
}
