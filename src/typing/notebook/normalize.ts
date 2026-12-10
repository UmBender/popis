/** Most lines of one part; a single block larger than this is a part by itself (ADR-T48-1). */
export const MAX_PART_LINES = 60;

/**
 * Notebook code as text the typing engine can type: leading tabs become four
 * spaces, trailing spaces and blank lines go, line ends are LF (ADR-T48-1).
 */
export function normalizeCode(code: string): string {
  const out: string[] = [];
  for (const raw of code.split(/\r\n|\r|\n/)) {
    const line = raw.trimEnd();
    if (line === "") continue;
    const unindented = line.replace(/^[ \t]*/, "");
    const indent = line.slice(0, line.length - unindented.length);
    const rest = unindented.replace(/\t/g, " ");
    out.push(indent.replace(/\t/g, "    ") + rest);
  }
  return out.join("\n");
}

/** A line with no indentation. */
function isTopLevel(line: string): boolean {
  return /^\S/.test(line);
}

/** Whether `line` starts a new top-level block, given the line before it. */
function startsBlock(line: string, prev: string): boolean {
  return (
    isTopLevel(line) &&
    !line.startsWith("}") &&
    isTopLevel(prev) &&
    (prev.startsWith("}") || prev.endsWith(";"))
  );
}

/**
 * Cuts normalized code at top-level blocks and packs neighbouring blocks into
 * parts of at most `maxLines` lines; `parts.join("\n")` is the input again.
 */
export function splitParts(code: string, maxLines: number = MAX_PART_LINES): string[] {
  if (code === "") return [];
  const lines = code.split("\n");
  const blocks: string[][] = [[]];
  lines.forEach((line, i) => {
    const prev = lines[i - 1];
    if (prev !== undefined && startsBlock(line, prev)) blocks.push([]);
    blocks[blocks.length - 1]?.push(line);
  });
  const parts: string[][] = [];
  for (const block of blocks) {
    const last = parts[parts.length - 1];
    if (last !== undefined && last.length + block.length <= maxLines) last.push(...block);
    else parts.push([...block]);
  }
  return parts.map((p) => p.join("\n"));
}

/** The parts to type for a template's raw code. */
export function notebookParts(code: string): string[] {
  return splitParts(normalizeCode(code));
}
