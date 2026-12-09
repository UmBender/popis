/** Most lines of one part; a single block larger than this is a part by itself (ADR-T48-1). */
export const MAX_PART_LINES = 60;

/**
 * Notebook code as text the typing engine can type: leading tabs become four
 * spaces, trailing spaces and blank lines go, line ends are LF (ADR-T48-1).
 */
export function normalizeCode(code: string): string {
  void code;
  throw new Error("todo");
}

/**
 * Cuts normalized code at top-level blocks and packs neighbouring blocks into
 * parts of at most `maxLines` lines; `parts.join("\n")` is the input again.
 */
export function splitParts(code: string, maxLines: number = MAX_PART_LINES): string[] {
  void code;
  void maxLines;
  throw new Error("todo");
}

/** The parts to type for a template's raw code. */
export function notebookParts(code: string): string[] {
  void code;
  throw new Error("todo");
}
