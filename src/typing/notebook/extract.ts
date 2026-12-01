import type { NotebookExtract, NotebookFile } from "./types";

/** Read the templates of the notebook's book, in book order (ADR-T69-1). */
export function extractNotebook(files: readonly NotebookFile[]): NotebookExtract {
  throw new Error(`todo: ${files.length}`);
}
