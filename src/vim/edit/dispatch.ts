import { countKeys, snapshot } from "../buffer";
import { pressCmdline, startCmdline } from "../ex";
import { incrementAt } from "../increment";
import type { Key } from "../keys";
import { runMotion } from "../motions";
import { parse, parseVisual, toCommand, type Parsed } from "../parse";
import {
  getRegister,
  isRegisterName,
  macroKeys,
  recordMacro,
  registerText,
  storeRegister,
  type WriteKind,
} from "../registers";
import type { UndoStep, VimState } from "../state";
import { enterVisual, pressVisual, reselect } from "../visual";
import { joinCommand, put, redo, replaceChars, toggleChars, undo } from "./commands";
import { openLine, pressInsert, startInsert } from "./insert";
import { LINE_TARGET, motionTarget, operate } from "./operators";

/** `.`: types the last change again; a new count replaces the old one. */
function repeatChange(state: VimState, count: number | null): VimState {
  const change = state.lastChange;
  if (change === null) return state;
  // A register prefix goes first; a numbered register moves on to the next one.
  const named = change.keys[0] === '"';
  const name = named ? (change.keys[1] as Key) : "";
  const moved = /^[1-8]$/.test(name) ? String(Number(name) + 1) : name;
  const prefix = named ? ['"', moved] : [];
  const rest = named ? change.keys.slice(2) : change.keys;
  const keys = [...prefix, ...countKeys(count ?? change.count), ...rest, ...change.typed];
  let s = state;
  for (const key of keys) s = dispatch(s, key);
  return s;
}

function runCommand(state: VimState, name: string, count: number | null, arg: string): VimState {
  const { cursor, lines } = state;
  const text = lines[cursor.line] as string;
  switch (name) {
    case "x":
      return operate(state, "d", count, motionTarget("l"), ["x"]);
    case "X":
      return operate(state, "d", count, motionTarget("h"), ["X"]);
    case "D":
      return operate(state, "d", count, motionTarget("$"), ["D"]);
    case "C":
      return operate(state, "c", count, motionTarget("$"), ["C"]);
    case "s":
      return operate(state, "c", count, motionTarget("l"), ["s"]);
    case "S":
      return operate(state, "c", count, LINE_TARGET, ["S"]);
    case "Y":
      // Neovim 0.12 with --clean: Y is yy, not y$.
      return operate(state, "y", count, LINE_TARGET, ["Y"]);
    case "~":
      return toggleChars(state, count);
    case "r":
      return replaceChars(state, count, arg);
    case "p":
      return put(state, count, true);
    case "P":
      return put(state, count, false);
    case "u":
      return undo(state, count);
    case "<C-r>":
      return redo(state, count);
    case ".":
      return repeatChange(state, count);
    case "v":
      return enterVisual(state, "char");
    case "V":
      return enterVisual(state, "line");
    case "<C-v>":
      return enterVisual(state, "block");
    case "gv":
      return reselect(state);
    case "q":
      return { ...state, recording: { name: arg, keys: [] } };
    case "@":
      return runMacro(state, count, arg);
    case "<C-a>":
      return incrementAt(state, count, 1);
    case "<C-x>":
      return incrementAt(state, count, -1);
    case ":":
      return startCmdline(state);
    case "J":
      return joinCommand(state, count);
    case "i":
      return startInsert(state, snapshot(state), count, ["i"], "here");
    case "a": {
      const col = text.length > 0 ? cursor.col + 1 : cursor.col;
      const at = { ...state, cursor: { line: cursor.line, col } };
      return startInsert(at, snapshot(at), count, ["a"], "here");
    }
    case "I": {
      const indent = text.search(/\S/);
      const col = indent >= 0 ? indent : text.length;
      const at = { ...state, cursor: { line: cursor.line, col } };
      return startInsert(at, snapshot(at), count, ["I"], "here");
    }
    case "A": {
      const at = { ...state, cursor: { line: cursor.line, col: text.length } };
      return startInsert(at, snapshot(at), count, ["A"], "here");
    }
    case "o":
      return startInsert(openLine(state, true), snapshot(state), count, ["o"], "below");
    default:
      return startInsert(openLine(state, false), snapshot(state), count, ["O"], "above");
  }
}

// ---------------------------------------------------------------- entry point

/** The movements that send a delete to register 1 even inside a line. */
const REGISTER_ONE_MOTIONS = new Set<string>([..."%()`/?nN{}"]);

type Write = { readonly kind: WriteKind; readonly one: boolean };

/** What a command does to the registers: a copy, a delete, or nothing. */
function writeOf(parsed: Extract<Parsed, { kind: "operator" | "command" }>): Write | null {
  if (parsed.kind === "operator") {
    if (parsed.op === "y") return { kind: "yank", one: false };
    if (parsed.op === ">" || parsed.op === "<") return null;
    const one =
      parsed.target.kind === "motion" && REGISTER_ONE_MOTIONS.has(parsed.target.motion.name);
    return { kind: "delete", one };
  }
  if (parsed.name === "Y") return { kind: "yank", one: false };
  return "xXDCsS".includes(parsed.name) ? { kind: "delete", one: false } : null;
}

/** The same for a command typed in visual mode. */
function visualWriteOf(keys: readonly Key[]): Write | null {
  const parsed = parseVisual(keys);
  if (parsed.kind !== "command") return null;
  if (parsed.name === "y") return { kind: "yank", one: false };
  return ["d", "x", "c", "s"].includes(parsed.name) ? { kind: "delete", one: false } : null;
}

function finishWrite(
  idle: VimState,
  next: VimState,
  write: Write | null,
  use: string | null,
): VimState {
  return write === null ? next : storeRegister(idle, next, write.kind, use, write.one);
}

function pressNormal(state: VimState, key: Key, use: string | null): VimState {
  const typed = state.pending;
  if (key === "<BS>") {
    const pending = parse(typed);
    if (pending.kind === "incomplete" && pending.searching) {
      return { ...state, pending: pending.patternLength === 0 ? [] : typed.slice(0, -1) };
    }
  }
  const keys = [...typed, key];
  const parsed = parse(keys);
  const idle: VimState = { ...state, pending: [] };
  switch (parsed.kind) {
    case "incomplete":
      return { ...state, pending: keys };
    case "invalid":
      return idle;
    case "motion": {
      const moved = runMotion(idle, toCommand(parsed.motion, parsed.count));
      return { ...moved.state, failed: !moved.ok };
    }
    case "command": {
      if ((parsed.name === "p" || parsed.name === "P") && use !== null) {
        // Paste from the named register; the unnamed one is not touched.
        const source = getRegister(idle, use);
        if (source === null) return { ...idle, failed: true };
        const put = runCommand({ ...idle, register: source }, parsed.name, parsed.count, "");
        return { ...put, register: idle.register };
      }
      const next = runCommand(idle, parsed.name, parsed.count, parsed.arg);
      return finishWrite(idle, next, writeOf(parsed), use);
    }
    case "operator": {
      const target = parsed.target;
      const targetKeys =
        target.kind === "line"
          ? [parsed.op]
          : target.kind === "object"
            ? [...target.object]
            : target.motion.keys;
      const next = operate(idle, parsed.op, parsed.count, target, [parsed.op, ...targetKeys]);
      return finishWrite(idle, next, writeOf(parsed), use);
    }
  }
}

/** The key the macro runner types for a character of the register. */
const macroKey = (state: VimState, key: Key): Key =>
  key === "\n" ? (state.mode === "insert" ? "<CR>" : "j") : key;

/** `@x`, `@@` and a count: types the register again, and stops at the first failure. */
function runMacro(state: VimState, count: number | null, name: string): VimState {
  const letter = name === "@" ? state.lastMacro : name;
  const register = letter === null ? null : getRegister(state, letter);
  if (letter === null || register === null) return { ...state, failed: true };
  const keys = macroKeys(registerText(register));
  let s: VimState = { ...state, lastMacro: letter };
  for (let n = count ?? 1; n > 0 && !s.failed; n--) {
    for (const key of keys) {
      s = dispatch({ ...s, failed: false }, macroKey(s, key));
      if (s.failed) break;
    }
  }
  return oneUndoStep(state, s);
}

/** Vim undoes a whole macro run at once: its undo steps become one. */
function oneUndoStep(start: VimState, end: VimState): VimState {
  const first = start.undo.length;
  const added = end.undo.slice(first);
  const grew =
    end.undo.length > first && end.undo.slice(0, first).every((s, i) => s === start.undo[i]);
  if (!grew || added.length < 2) return end;
  const merged = { before: (added[0] as UndoStep).before, after: (added.at(-1) as UndoStep).after };
  return { ...end, undo: [...end.undo.slice(0, first), merged] };
}

/** `lastChange` and the insert session that a register prefix opened remember it. */
function withPrefix(before: VimState, next: VimState, prefix: readonly Key[]): VimState {
  let result = next;
  if (next.lastChange !== null && next.lastChange !== before.lastChange) {
    result = {
      ...result,
      lastChange: { ...next.lastChange, keys: [...prefix, ...next.lastChange.keys] },
    };
  }
  const session = next.session;
  if (session !== null && session !== before.session) {
    const change = { ...session.change, keys: [...prefix, ...session.change.keys] };
    result = { ...result, session: { ...session, change } };
  }
  return result;
}

/** A key typed in normal or visual mode, with the `"x` register prefix in front of the command. */
function pressCommand(state: VimState, key: Key): VimState {
  const pending = state.pending;
  const visual = state.mode === "visual";
  const quote = pending.indexOf('"');
  const isCount = (keys: readonly Key[]): boolean => keys.every((k) => k >= "0" && k <= "9");
  // The prefix comes first or after a count: `"a3p` and `3"ap`.
  if (quote < 0 || !isCount(pending.slice(0, quote))) {
    if (key === '"' && isCount(pending)) return { ...state, pending: [...pending, '"'] };
    if (!visual) return pressNormal(state, key, null);
    return finishWrite(state, pressVisual(state, key), visualWriteOf([...pending, key]), null);
  }
  if (pending.length === quote + 1) {
    return { ...state, pending: isRegisterName(key) ? [...pending, key] : [] };
  }
  const use = pending[quote + 1] as Key;
  const rest = [...pending.slice(0, quote), ...pending.slice(quote + 2)];
  const idle: VimState = { ...state, pending: rest };
  let next: VimState;
  if (visual) {
    next = finishWrite(idle, pressVisual(idle, key), visualWriteOf([...rest, key]), use);
  } else {
    next = pressNormal(idle, key, use);
  }
  // A command still being typed keeps the prefix in front of its keys.
  if (next.pending.length > 0) return { ...next, pending: ['"', use, ...next.pending] };
  return withPrefix(idle, next, ['"', use]);
}

function dispatch(state: VimState, key: Key): VimState {
  switch (state.mode) {
    case "insert":
      return pressInsert(state, key);
    case "cmdline":
      return pressCmdline(state, key);
    case "normal":
    case "visual":
      return pressCommand(state, key);
  }
}

/**
 * Types one key with every command allowed: movements, operators, text
 * objects, the insert commands, `u`, `<C-r>` and `.` (ADR-T14-1).
 */
export function pressEditKey(state: VimState, key: Key): VimState {
  const recording = state.recording;
  if (recording !== null && key === "q" && state.mode === "normal" && state.pending.length === 0) {
    return recordMacro(state, recording.name, recording.keys);
  }
  const next = dispatch({ ...state, failed: false }, key);
  if (recording === null || next.recording === null) return next;
  // Only the keys typed here are recorded, not those a macro or `.` types.
  return { ...next, recording: { name: recording.name, keys: [...recording.keys, key] } };
}
