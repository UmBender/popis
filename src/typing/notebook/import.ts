import type { NotebookData, NotebookExtract } from "./types";

export const NOTEBOOK_REPOSITORY = "https://github.com/GEMPRO-CODE/gempro-notebook";

/** The data committed in `data/notebook.json`. */
export function buildNotebookData(extract: NotebookExtract, commit: string): NotebookData {
  throw new Error(`todo: ${commit} ${extract.templates.length}`);
}

/** The report of `docs/architecture/Templates do notebook.md`, in Portuguese. */
export function buildNotebookReport(extract: NotebookExtract, commit: string): string {
  throw new Error(`todo: ${commit} ${extract.templates.length}`);
}
