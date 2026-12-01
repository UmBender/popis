export type NotebookEdition = "core" | "extended";

export interface NotebookFile {
  /** Relative to the notebook's root: `content/dsa/main.tex`. */
  readonly path: string;
  readonly content: string;
}

export interface NotebookTemplate {
  /** The file's path without the `content/` prefix: `dsa/fenwick-tree.cpp`. */
  readonly id: string;
  /** Folder of the `main.tex` that lists the template. */
  readonly category: string;
  /** LaTeX, as in the notebook, with whitespace collapsed. */
  readonly title: string;
  readonly summary: string;
  readonly edition: NotebookEdition;
  readonly code: string;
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
