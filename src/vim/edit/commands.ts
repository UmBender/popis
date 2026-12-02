import {
  firstNonBlank,
  joinLines,
  replaceLine,
  snapshot,
  withCursor,
  withUndo,
} from "../buffer";
import type { Change, Pos, Snapshot, VimState } from "../state";

// ---------------------------------------------------------------- other commands

function toggleCase(ch: string): string {
  const upper = ch.toUpperCase();
  return ch === upper ? ch.toLowerCase() : upper;
}

export function put(state: VimState, count: number | null, after: boolean): VimState {
  const { register } = state;
  if (register === null) return { ...state, failed: true };
  const n = count ?? 1;
  const { line, col } = state.cursor;
  const before = snapshot(state);
  const change: Change = { count, keys: [after ? "p" : "P"], typed: [] };
  const mark = { ...state, lastChange: change };
  if (register.linewise) {
    const block = Array.from({ length: n }, () => register.lines).flat();
    const at = after ? line + 1 : line;
    const lines = [...state.lines.slice(0, at), ...block, ...state.lines.slice(at)];
    const moved = withCursor({ ...mark, lines }, at, firstNonBlank(block[0] as string));
    return withUndo(state, before, moved);
  }
  const current = state.lines[line] as string;
  const insertCol = after && current.length > 0 ? col + 1 : col;
  const parts = register.lines.join("\n").repeat(n).split("\n");
  const prefix = current.slice(0, insertCol);
  const suffix = current.slice(insertCol);
  if (parts.length === 1) {
    const text = parts[0] as string;
    const lines = replaceLine(state.lines, line, prefix + text + suffix);
    const moved = withCursor({ ...mark, lines }, line, insertCol + Math.max(0, text.length - 1));
    return withUndo(state, before, moved);
  }
  const lines = [
    ...state.lines.slice(0, line),
    prefix + (parts[0] as string),
    ...parts.slice(1, -1),
    (parts.at(-1) as string) + suffix,
    ...state.lines.slice(line + 1),
  ];
  return withUndo(state, before, withCursor({ ...mark, lines }, line, insertCol));
}

export function replaceChars(state: VimState, count: number | null, char: string): VimState {
  const n = count ?? 1;
  const { line, col } = state.cursor;
  const text = state.lines[line] as string;
  if (col + n > text.length) return { ...state, failed: true };
  const change: Change = { count, keys: ["r", char], typed: [] };
  const before = snapshot(state);
  if (char === "<CR>") {
    const lines = [
      ...state.lines.slice(0, line),
      text.slice(0, col),
      text.slice(col + n),
      ...state.lines.slice(line + 1),
    ];
    const moved = withCursor({ ...state, lines, lastChange: change }, line + 1, 0);
    return withUndo(state, before, moved);
  }
  const replaced = text.slice(0, col) + char.repeat(n) + text.slice(col + n);
  const lines = replaceLine(state.lines, line, replaced);
  const moved = withCursor({ ...state, lines, lastChange: change }, line, col + n - 1);
  return withUndo(state, before, moved);
}

export function toggleChars(state: VimState, count: number | null): VimState {
  const { line, col } = state.cursor;
  const text = state.lines[line] as string;
  if (text === "") return state;
  const end = Math.min(text.length, col + (count ?? 1));
  const toggled = [...text.slice(col, end)].map(toggleCase).join("");
  const lines = replaceLine(state.lines, line, text.slice(0, col) + toggled + text.slice(end));
  const change: Change = { count, keys: ["~"], typed: [] };
  const moved = withCursor({ ...state, lines, lastChange: change }, line, end);
  return withUndo(state, snapshot(state), moved);
}

/** Where undo and redo leave the cursor (Vim's u_undoredo()). */
function afterUndo(state: VimState, target: Snapshot, saved: Pos): VimState {
  const lines = target.lines;
  const base = { ...state, lines };
  // Every command saves the cursor in or next to the lines it changes, so
  // Vim puts the cursor back where it was; a redo can leave that line behind.
  if (saved.line >= lines.length) {
    return { ...base, cursor: { line: lines.length - 1, col: 0 }, curswant: 0 };
  }
  return withCursor(base, saved.line, saved.col);
}

export function undo(state: VimState, count: number | null): VimState {
  let s = state;
  for (let left = count ?? 1; left > 0; left--) {
    const step = s.undo.at(-1);
    if (step === undefined) return { ...s, failed: true };
    const moved = afterUndo(s, step.before, step.before.cursor);
    s = { ...moved, undo: s.undo.slice(0, -1), redo: [...s.redo, step] };
  }
  return s;
}

export function redo(state: VimState, count: number | null): VimState {
  let s = state;
  for (let left = count ?? 1; left > 0; left--) {
    const step = s.redo.at(-1);
    if (step === undefined) return { ...s, failed: true };
    const moved = afterUndo(s, step.after, step.before.cursor);
    s = { ...moved, redo: s.redo.slice(0, -1), undo: [...s.undo, step] };
  }
  return s;
}

/** `J`: joins `count` lines (at least two); a count past the end joins what is left. */
export function joinCommand(state: VimState, count: number | null): VimState {
  const from = state.cursor.line;
  const last = state.lines.length - 1;
  let n = Math.max(2, count ?? 2);
  if (from + n - 1 > last) {
    if (n <= 2) return { ...state, failed: true };
    n = last - from + 1;
  }
  if (n < 2) return { ...state, failed: true };
  const joined = joinLines(state.lines, from, n);
  const change: Change = { count, keys: ["J"], typed: [] };
  const moved = withCursor({ ...state, lines: joined.lines, lastChange: change }, from, joined.col);
  return withUndo(state, snapshot(state), moved);
}
