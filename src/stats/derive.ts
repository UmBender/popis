import type { GdbCmdSelection } from "../gdb/cmd-levels";
import type { GdbOutSelection } from "../gdb/out-levels";
import type { RegexSelection } from "../regex/levels";
import type { Attempt } from "../session/engine";
import type { ShellSelection } from "../shell/levels";
import type { EditSelection } from "../vim/edit-levels";
import type { EditRound, EditRoundConfig } from "../vim/edit-round";
import type { MotionSelection } from "../vim/levels";
import type { Round } from "../vim/round";
import type { TrainingEvent } from "./event";

/** Event `config` tag for a GDB Comandos round or stored result. */
export function gdbCmdEventConfig(level?: GdbCmdSelection): string {
  if (level === undefined) return "cmd";
  return level === "all" ? "all" : `L${String(level)}`;
}

/** Event `config` tag for a GDB Saída round or stored result. */
export function gdbOutEventConfig(level?: GdbOutSelection): string {
  if (level === undefined) return "out";
  return level === "all" ? "all" : `L${String(level)}`;
}

/** Event `config` tag for a Shell Comandos round or stored result. */
export function shellEventConfig(level?: ShellSelection): string {
  if (level === undefined) return "cmd";
  return level === "all" ? "all" : `L${String(level)}`;
}

/** Event `config` tag for a Regex Prática round or stored result. */
export function regexEventConfig(level?: RegexSelection): string {
  if (level === undefined) return "practice";
  return level === "all" ? "all" : `L${String(level)}`;
}

/** What `sessionEvents` needs of a stored session. */
export type SessionLike = {
  readonly mode: string;
  readonly finishedAt: number;
  readonly log: readonly Attempt[];
};

/** One event per attempt of a calculation or competitive programming session. */
export function sessionEvents(session: SessionLike): TrainingEvent[] {
  return session.log.map((attempt, i) => ({
    at: session.finishedAt,
    drill: "calc",
    config: session.mode,
    kc: attempt.problem.skill,
    ok: attempt.outcome === "correct",
    timeMs: attempt.timeMs,
    extra: {
      seed: attempt.problem.seed,
      i,
      outcome: attempt.outcome,
      corrections: attempt.corrections,
    },
  }));
}

/** The first command of a solution in Vim notation, without count or register. */
export function mainCommand(solution: string): string {
  let rest = solution;
  for (let prefix = /^(\d+|".?)/.exec(rest); prefix !== null; prefix = /^(\d+|".?)/.exec(rest)) {
    rest = rest.slice(prefix[0].length);
  }
  return /^(<[^>]*>|.)/su.exec(rest)?.[1] ?? "";
}

/** Event `config` tag for a Vim motion round or stored result. */
export function motionEventConfig(level: MotionSelection): string {
  return level === "all" ? "all" : `L${String(level)}`;
}

/** One event per target of a Vim motion round. */
export function motionEvents(
  round: Pick<Round, "config" | "results">,
  at: number,
): TrainingEvent[] {
  const config = motionEventConfig(round.config.level);
  return round.results.map((r) => ({
    at,
    drill: "vim.motion",
    config,
    kc: mainCommand(r.solution),
    ok: !r.skipped,
    timeMs: r.timeMs,
    extra: {
      seed: r.seed,
      i: r.index,
      keys: r.keys,
      min: r.minimum,
      sol: r.solution,
      skipped: r.skipped,
      snippet: r.snippetId,
    },
  }));
}

/** Event `config` tag for a Vim edit round or stored result. */
export function editEventConfig(level?: EditSelection): string {
  if (level === undefined) return "edit";
  return level === "all" ? "all" : `L${String(level)}`;
}

/** One event per edit of a Vim edit round. */
export function editEvents(
  round: Pick<EditRound, "results"> & { readonly config?: Pick<EditRoundConfig, "level"> },
  at: number,
): TrainingEvent[] {
  const config = editEventConfig(round.config?.level);
  return round.results.map((r) => ({
    at,
    drill: "vim.edit",
    config,
    kc: r.kind,
    ok: !r.skipped,
    timeMs: r.timeMs,
    extra: {
      seed: r.seed,
      i: r.index,
      keys: r.keys,
      min: r.referenceKeys,
      sol: r.reference,
      skipped: r.skipped,
      snippet: r.snippetId,
    },
  }));
}
