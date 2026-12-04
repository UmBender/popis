import type { Mode } from "../../vim/state";
import type { Frame } from "../../vim/lessons";

// T77 AC-2: what the last key changed between two frames of a Vim example.

const MODE_NAMES: Readonly<Record<Mode, string>> = {
  normal: "normal",
  insert: "inserção",
  visual: "visual",
  cmdline: "linha de comando",
};

export function describeFrameChange(before: Frame, after: Frame): string {
  const length = Math.max(before.lines.length, after.lines.length);
  for (let i = 0; i < length; i++) {
    if (before.lines[i] !== after.lines[i]) return `Mudou: o texto da linha ${String(i + 1)}.`;
  }
  if (before.mode !== after.mode) {
    return `Mudou: o modo, de ${MODE_NAMES[before.mode]} para ${MODE_NAMES[after.mode]}.`;
  }
  if (before.cursor.line !== after.cursor.line || before.cursor.col !== after.cursor.col) {
    const from = `da linha ${String(before.cursor.line + 1)}, coluna ${String(before.cursor.col + 1)}`;
    const to = `a linha ${String(after.cursor.line + 1)}, coluna ${String(after.cursor.col + 1)}`;
    return `Mudou: o cursor, ${from} para ${to}.`;
  }
  return "Nada mudou.";
}
