import { createRng, deriveSeed } from "../../core/rng";
import type { CheckContext } from "../check";
import { parseCommand, type GdbAction } from "../commands";
import { programById } from "../programs";
import {
  genBreakCond,
  genBreakFuncao,
  genBreakLinha,
  genCondition,
  genGerir,
  genIgnore,
  genIniciar,
  genTbreak,
} from "./breakpoints";
import { genAndar, genOlhar, genPilha } from "./navigate";
import { GDB_CMD_KINDS, type GdbCmdKind, type GdbCommandItem, type ItemSpec } from "./shared";
import { genCrash, genMudar, genVigia } from "./state";

function mustParse(cmd: string): GdbAction {
  const res = parseCommand(cmd);
  if (!res.ok) throw new Error(`invalid canonical command "${cmd}": ${res.error}`);
  return res.action;
}

function buildItem(seed: number, index: number, kind: GdbCmdKind, spec: ItemSpec): GdbCommandItem {
  const prog = programById(spec.programId);
  const frameCount = Math.max(1, spec.stop.frames.length);
  const context: CheckContext = {
    file: prog.file,
    currentFrame: spec.stop.currentFrame,
    frameCount,
  };
  return {
    seed,
    index,
    kind,
    kc: `gdb.cmd.${kind}`,
    programId: prog.id,
    file: prog.file,
    lines: prog.lines,
    stop: spec.stop,
    prompt: spec.prompt,
    canonical: spec.canonical,
    alternatives: spec.alternatives,
    expected: mustParse(spec.canonical),
    context,
    setupCommands: spec.setupCommands,
    oracleProbe: spec.oracleProbe,
  };
}

/** Deterministic generator for GDB Comandos items (AC-3). */
export function generateCommandItem(
  seed: number,
  index: number,
  kinds: readonly GdbCmdKind[],
): GdbCommandItem {
  const pool = kinds.length > 0 ? kinds : GDB_CMD_KINDS;
  const itemSeed = deriveSeed(seed, index);
  const rng = createRng(itemSeed);
  const kind = rng.pick(pool);

  let spec: ItemSpec;
  switch (kind) {
    case "iniciar":
      spec = genIniciar(rng);
      break;
    case "break-linha":
      spec = genBreakLinha(rng);
      break;
    case "break-funcao":
      spec = genBreakFuncao(rng);
      break;
    case "tbreak":
      spec = genTbreak(rng);
      break;
    case "break-cond":
      spec = genBreakCond(rng);
      break;
    case "condition":
      spec = genCondition(rng);
      break;
    case "gerir":
      spec = genGerir(rng);
      break;
    case "ignore":
      spec = genIgnore(rng);
      break;
    case "andar":
      spec = genAndar(rng);
      break;
    case "olhar":
      spec = genOlhar(rng);
      break;
    case "pilha":
      spec = genPilha(rng);
      break;
    case "vigia":
      spec = genVigia(rng);
      break;
    case "mudar":
      spec = genMudar(rng);
      break;
    case "crash":
      spec = genCrash(rng);
      break;
  }

  return buildItem(itemSeed, index, kind, spec);
}
