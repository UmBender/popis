export type NotebookEdition = "core" | "extended";

/** Library entry adapted for the Notebook typing drill (T152). */
export interface LibraryTemplate {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly summary: string;
  readonly code: string;
}

export interface NotebookFile {
  /** Relative to the notebook's root: `content/dsa/main.tex`. */
  readonly path: string;
  readonly content: string;
}

export interface NotebookTemplate extends LibraryTemplate {
  readonly edition: NotebookEdition;
}

export type NotebookWarningKind = "missing-file" | "duplicate" | "malformed";

export interface NotebookWarning {
  readonly kind: NotebookWarningKind;
  /** The `.tex` file where the problem is. */
  readonly source: string;
  /** The cited file's path, or the macro's name. */
  readonly detail: string;
}

export interface NotebookExtract {
  readonly templates: readonly NotebookTemplate[];
  readonly warnings: readonly NotebookWarning[];
}

export interface NotebookSource {
  readonly repository: string;
  readonly commit: string;
}

export interface NotebookData {
  readonly source: NotebookSource;
  readonly templates: readonly NotebookTemplate[];
}
