import { normalCursor, replaceLine, withUndo } from "../buffer";
import type { Key } from "../keys";
import { isChar } from "../parse";
import { getRegister, isRegisterName, registerText } from "../registers";
import type { Change, Session, Snapshot, VimState } from "../state";
import { finishBlockInsert } from "../visual";

// ---------------------------------------------------------------- insert mode

export function insertText(state: VimState, text: string): VimState {
  const { line, col } = state.cursor;
  const current = state.lines[line] as string;
  const lines = replaceLine(state.lines, line, current.slice(0, col) + text + current.slice(col));
  return { ...state, lines, cursor: { line, col: col + text.length }, curswant: col + text.length };
}

export function insertBreak(state: VimState): VimState {
  const { line, col } = state.cursor;
  const current = state.lines[line] as string;
  const lines = [
    ...state.lines.slice(0, line),
    current.slice(0, col),
    current.slice(col),
    ...state.lines.slice(line + 1),
  ];
  return { ...state, lines, cursor: { line: line + 1, col: 0 }, curswant: 0 };
}

function insertBackspace(state: VimState): VimState {
  const { line, col } = state.cursor;
  const current = state.lines[line] as string;
  if (col > 0) {
    const lines = replaceLine(state.lines, line, current.slice(0, col - 1) + current.slice(col));
    return { ...state, lines, cursor: { line, col: col - 1 }, curswant: col - 1 };
  }
  if (line === 0) return state;
  const previous = state.lines[line - 1] as string;
  const lines = [
    ...state.lines.slice(0, line - 1),
    previous + current,
    ...state.lines.slice(line + 1),
  ];
  const cursor = { line: line - 1, col: previous.length };
  return { ...state, lines, cursor, curswant: previous.length };
}

/** One key of an insert session; null when the key does nothing there. */
function insertKey(state: VimState, key: Key): VimState | null {
  if (key === "<CR>") return insertBreak(state);
  if (key === "<BS>") return insertBackspace(state);
  return isChar(key) ? insertText(state, key) : null;
}

/** Opens an empty line below or above the cursor's line and moves onto it. */
export function openLine(state: VimState, below: boolean): VimState {
  const at = state.cursor.line + (below ? 1 : 0);
  const lines = [...state.lines.slice(0, at), "", ...state.lines.slice(at)];
  return { ...state, lines, cursor: { line: at, col: 0 }, curswant: 0 };
}

export function startInsert(
  at: VimState,
  before: Snapshot,
  count: number | null,
  keys: readonly Key[],
  opened: "here" | "below" | "above",
): VimState {
  return {
    ...at,
    mode: "insert",
    pending: [],
    session: { before, count: count ?? 1, opened, change: { count, keys }, typed: [] },
  };
}

/**
 * `<C-r>` and a register name: the text goes in as typed, and `.` repeats the
 * text itself, not the `<C-r>`. A key that names no register is dropped.
 */
function pasteRegister(state: VimState, session: Session, key: Key): VimState {
  const register = isRegisterName(key) ? getRegister(state, key) : null;
  const waiting: Session = { ...session, ctrlR: false };
  if (register === null) return { ...state, session: waiting };
  let at: VimState = state;
  const typed: Key[] = [];
  // Code units, so every typed key is one character.
  for (const ch of registerText(register).split("")) {
    const pressed = ch === "\n" ? "<CR>" : ch;
    at = ch === "\n" ? insertBreak(at) : insertText(at, ch);
    typed.push(pressed);
  }
  return { ...at, session: { ...waiting, typed: [...session.typed, ...typed] } };
}

export function pressInsert(state: VimState, key: Key): VimState {
  // Insert mode always has its session.
  const session = state.session as Session;
  if (session.ctrlR === true) return pasteRegister(state, session, key);
  if (key === "<C-r>") return { ...state, session: { ...session, ctrlR: true } };
  if (key !== "<Esc>") {
    const next = insertKey(state, key);
    if (next === null) return state;
    return { ...next, session: { ...session, typed: [...session.typed, key] } };
  }
  // Esc: repeat the text for a count, go back to normal mode, one column left.
  let at = state;
  for (let left = session.count; left > 1; left--) {
    if (session.opened !== "here") at = openLine(at, true);
    // The typed keys were all accepted the first time.
    for (const typed of session.typed) at = insertKey(at, typed) as VimState;
  }
  const { line, col } = at.cursor;
  const cursor = normalCursor(at.lines, line, col > 0 ? col - 1 : 0);
  const change: Change = {
    count: session.change.count,
    keys: session.change.keys,
    typed: [...session.typed, "<Esc>"],
  };
  const done: VimState = {
    ...at,
    mode: "normal",
    session: null,
    cursor,
    curswant: cursor.col,
    lastChange: session.noRepeat === true ? state.lastChange : change,
  };
  const finished = session.block === undefined ? done : finishBlockInsert(done, session);
  return withUndo(state, session.before, finished);
}
