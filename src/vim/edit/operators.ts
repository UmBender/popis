import {
  cmp,
  firstNonBlank,
  lineLength,
  shiftLine,
  snapshot,
  withCursor,
  withUndo,
  type Mut,
} from "../buffer";
import type { Key } from "../keys";
import { endWord, fwdWord, runMotion, wordWalk } from "../motions";
import { toCommand, type Motion, type Op, type Target } from "../parse";
import type { Change, Pos, Register, VimState } from "../state";
import { textObjectAt } from "../textobjects";

// ---------------------------------------------------------------- operators

type Range = {
  readonly start: Pos;
  readonly end: Pos;
  readonly inclusive: boolean;
  readonly linewise: boolean;
  /** The range comes from a text object. */
  readonly object?: boolean;
};

/** Only blanks lie before the position (Vim's inindent(0) at the start of a range). */
function inIndentAt(lines: readonly string[], pos: Pos): boolean {
  const text = lines[pos.line] as string;
  let col = 0;
  while (text.charAt(col) === " " || text.charAt(col) === "\t") col++;
  return col >= pos.col;
}

type Found = { readonly range: Range | null; readonly base: VimState };

/** The range of a movement with an operator pending; null when the movement fails. */
function motionRange(state: VimState, op: Op, count: number | null, motion: Motion): Found {
  const n = count ?? 1;
  const { cursor, lines } = state;
  const text = lines[cursor.line] as string;
  const last = lines.length - 1;
  let to: Pos;
  let inclusive = false;
  let linewise = false;
  let base = state;

  const adjustEnd = (pos: Mut): void => {
    // The end of the line is not a character: step back onto the last one.
    const length = lineLength(lines, pos.line);
    if (cmp(cursor, pos) < 0 && pos.col > 0 && pos.col >= length) {
      pos.col = length - 1;
      inclusive = true;
    }
  };

  switch (motion.name) {
    case "h":
      to = { line: cursor.line, col: Math.max(0, cursor.col - n) };
      break;
    case "l": {
      const max = text.length - 1;
      if (text.length === 0) {
        to = cursor;
      } else if (cursor.col + n <= max) {
        to = { line: cursor.line, col: cursor.col + n };
      } else {
        to = { line: cursor.line, col: max };
        inclusive = true;
      }
      break;
    }
    case "w":
    case "W": {
      const pos: Mut = { ...cursor };
      const w = { lines, pos, big: motion.name === "W" };
      const ch = text.charAt(cursor.col);
      if (op === "c" && ch !== "" && ch !== " " && ch !== "\t") {
        // "cw" on a word acts like "ce".
        endWord(w, n, true, false);
        inclusive = true;
      } else {
        fwdWord(w, n, true);
      }
      adjustEnd(pos);
      to = pos;
      break;
    }
    case "e":
    case "E": {
      const pos: Mut = { ...cursor };
      endWord({ lines, pos, big: motion.name === "E" }, n, false, false);
      inclusive = true;
      adjustEnd(pos);
      to = pos;
      break;
    }
    case "b":
    case "B": {
      const pos: Mut = { ...cursor };
      if (!wordWalk.b({ lines, pos, big: motion.name === "B" }, n)) return { range: null, base };
      to = pos;
      break;
    }
    case "ge": {
      const pos: Mut = { ...cursor };
      if (!wordWalk.ge({ lines, pos, big: false }, n)) return { range: null, base };
      inclusive = true;
      to = pos;
      break;
    }
    default: {
      const result = runMotion(state, toCommand(motion, count));
      base = { ...state, lastFind: result.state.lastFind, lastSearch: result.state.lastSearch };
      if (!result.ok) return { range: null, base };
      to = result.state.cursor;
      const name = motion.name;
      linewise = name === "j" || name === "k" || name === "gg" || name === "G";
      if (name === "%" && count !== null) linewise = true;
      inclusive = name === "$" || (name === "%" && count === null) || name === "f" || name === "t";
      if ((name === ";" || name === ",") && state.lastFind !== null) {
        // The kind being repeated, or its opposite for ",": f and t include the target.
        const kind = state.lastFind.kind;
        const wasForward = kind === "f" || kind === "t";
        inclusive = name === ";" ? wasForward : !wasForward;
      }
      // "}" ending on the last line takes that line's last character.
      if (name === "}" && to.line === last && lineLength(lines, last) !== 0) inclusive = true;
    }
  }

  const forward = cmp(to, cursor) >= 0;
  return {
    range: {
      start: forward ? cursor : to,
      end: forward ? to : cursor,
      inclusive,
      linewise,
    },
    base,
  };
}

/** The range an operator works on, or null when the command fails. */
function operatorRange(state: VimState, op: Op, count: number | null, target: Target): Found {
  const { cursor, lines } = state;
  if (target.kind === "line") {
    const n = count ?? 1;
    const last = lines.length - 1;
    if (n > 1 && cursor.line >= last) return { range: null, base: state };
    const end = { line: Math.min(last, cursor.line + n - 1), col: 0 };
    return { range: { start: cursor, end, inclusive: false, linewise: true }, base: state };
  }
  if (target.kind === "object") {
    const found = textObjectAt(lines, cursor, target.object, count ?? 1);
    const hit = found.range;
    if (hit === null)
      return { range: null, base: withCursor(state, found.cursor.line, found.cursor.col) };
    const { start, end, inclusive } = hit;
    return { range: { start, end, inclusive, linewise: false, object: true }, base: state };
  }
  return motionRange(state, op, count, target.motion);
}

/** The text of a range, as the register keeps it. */
function rangeText(lines: readonly string[], range: Range): Register {
  const { start, end } = range;
  if (range.linewise) return { lines: lines.slice(start.line, end.line + 1), linewise: true };
  const endCol = (line: number): number =>
    Math.min(lineLength(lines, line), range.inclusive ? end.col + 1 : end.col);
  if (start.line === end.line) {
    const only = (lines[start.line] as string).slice(start.col, endCol(end.line));
    return { lines: [only], linewise: false };
  }
  const middle = lines.slice(start.line + 1, end.line);
  return {
    lines: [
      (lines[start.line] as string).slice(start.col),
      ...middle,
      (lines[end.line] as string).slice(0, endCol(end.line)),
    ],
    linewise: false,
  };
}

/** The buffer without a character range. */
function deleteChars(lines: readonly string[], range: Range): string[] {
  const { start, end } = range;
  const endCol = Math.min(lineLength(lines, end.line), range.inclusive ? end.col + 1 : end.col);
  const joined =
    (lines[start.line] as string).slice(0, start.col) + (lines[end.line] as string).slice(endCol);
  return [...lines.slice(0, start.line), joined, ...lines.slice(end.line + 1)];
}

/** The buffer without whole lines; an empty buffer keeps one empty line. */
function deleteLines(lines: readonly string[], from: number, to: number): string[] {
  const rest = [...lines.slice(0, from), ...lines.slice(to + 1)];
  return rest.length === 0 ? [""] : rest;
}

/** Runs an operator over a range, the way Vim's do_pending_operator() and op_delete() do. */
function applyOperator(
  state: VimState,
  op: Op,
  count: number | null,
  keys: readonly Key[],
  found: Range,
): VimState {
  const { lines } = state;
  const { start } = found;
  let { end, inclusive, linewise } = found;

  // An exclusive end in column 0 ends on the line before.
  if (!linewise && !inclusive && end.col === 0 && end.line > start.line) {
    const line = end.line - 1;
    if (inIndentAt(lines, start)) {
      linewise = true;
      end = { line, col: 0 };
    } else {
      const length = lineLength(lines, line);
      end = { line, col: Math.max(0, length - 1) };
      inclusive = length > 0;
    }
  }
  // A multi-line delete that leaves only blanks around it works on whole lines.
  if (op === "d" && !linewise && end.line > start.line) {
    const endText = lines[end.line] as string;
    const from = end.col < endText.length && inclusive ? end.col + 1 : end.col;
    if (endText.slice(from).trim() === "" && inIndentAt(lines, start)) linewise = true;
  }
  const range: Range = { start, end, inclusive, linewise };
  const empty = !linewise && !inclusive && cmp(start, end) === 0;
  const change: Change = { count, keys, typed: [] };

  if (op === ">" || op === "<") {
    const last = lines.length - 1;
    const bottom = Math.min(end.line, last);
    const next = lines.map((text, i) =>
      i >= start.line && i <= bottom ? shiftLine(text, op, 1) : text,
    );
    // The cursor keeps its wanted column on the first line (nostartofline).
    const moved = withCursor(
      { ...state, lines: next, lastChange: change },
      start.line,
      state.curswant,
    );
    return withUndo(state, snapshot(state, start), { ...moved, curswant: state.curswant });
  }

  if (op === "y") {
    return withCursor({ ...state, register: rangeText(lines, range) }, start.line, start.col);
  }

  if (op === "d") {
    if (empty) return withCursor(state, start.line, start.col);
    if (linewise) {
      const next = deleteLines(lines, start.line, end.line);
      const line = Math.min(start.line, next.length - 1);
      // With 'nostartofline' the cursor keeps its wanted column; a text object
      // that became whole lines puts it on the first non-blank, as Neovim does.
      const col = found.object === true ? firstNonBlank(next[line] as string) : state.curswant;
      const moved = withCursor(
        { ...state, lines: next, register: rangeText(lines, range) },
        line,
        col,
      );
      return withUndo(state, snapshot(state, start), {
        ...moved,
        curswant: found.object === true ? moved.cursor.col : state.curswant,
        lastChange: change,
      });
    }
    if (start.line === end.line && lines[start.line] === "") return state;
    const moved = withCursor(
      { ...state, lines: deleteChars(lines, range), register: rangeText(lines, range) },
      start.line,
      start.col,
    );
    return withUndo(state, snapshot(state, start), { ...moved, lastChange: change });
  }

  // "c": delete, then insert where the range began.
  const before = snapshot(state, start);
  let next: VimState;
  if (linewise) {
    const kept = [...lines.slice(0, start.line), "", ...lines.slice(end.line + 1)];
    next = {
      ...state,
      lines: kept,
      register: rangeText(lines, range),
      cursor: { line: start.line, col: 0 },
    };
  } else if (empty) {
    next = { ...state, cursor: start };
  } else {
    next = {
      ...state,
      lines: deleteChars(lines, range),
      register: rangeText(lines, range),
      cursor: start,
    };
  }
  return {
    ...next,
    curswant: next.cursor.col,
    mode: "insert",
    pending: [],
    session: { before, count: 1, opened: "here", change: { count, keys }, typed: [] },
  };
}

/** `d`, `c` or `y` with a target. */
export function operate(
  state: VimState,
  op: Op,
  count: number | null,
  target: Target,
  keys: readonly Key[],
): VimState {
  const { range, base } = operatorRange(state, op, count, target);
  if (range === null) return { ...base, failed: true };
  return applyOperator(base, op, count, keys, range);
}

export const LINE_TARGET: Target = { kind: "line" };
export const motionTarget = (name: string): Target => ({
  kind: "motion",
  motion: { name, keys: [name] },
});
