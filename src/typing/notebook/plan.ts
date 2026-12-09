import type { NotebookResult } from "../../storage/notebook";
import type { NotebookEdition, NotebookTemplate } from "./types";

/** The files typed at the start of a contest, in order (ADR-T48-1). */
export const CONTEST_START_IDS = [
  "contest/template.cpp",
  "contest/.bashrc",
  "contest/.vimrc",
] as const;

/** Templates of an edition: `core` lists the core ones, `extended` lists all. */
export function templatesOf(
  templates: readonly NotebookTemplate[],
  edition: NotebookEdition,
): NotebookTemplate[] {
  void templates;
  void edition;
  throw new Error("todo");
}

/** Categories in the order of their first template. */
export function categoriesOf(templates: readonly NotebookTemplate[]): string[] {
  void templates;
  throw new Error("todo");
}

/** Templates whose title, id or summary hold every word of `query`, ignoring case. */
export function searchTemplates(
  templates: readonly NotebookTemplate[],
  query: string,
): NotebookTemplate[] {
  void templates;
  void query;
  throw new Error("todo");
}

/** LaTeX of a title or summary as plain text: `\texttt{x}` becomes `x`, `$` goes. */
export function plainLatex(text: string): string {
  void text;
  throw new Error("todo");
}

/** The three contest files; throws naming the one that is missing. */
export function contestStart(templates: readonly NotebookTemplate[]): NotebookTemplate[] {
  void templates;
  throw new Error("todo");
}

/** Ids of the `n` templates with the lowest best CPM (the contest start is not one). */
export function slowestIds(results: readonly NotebookResult[], n = 5): string[] {
  void results;
  void n;
  throw new Error("todo");
}

/** One of the slowest templates listed in `templates`, drawn from `seed`; null with no history. */
export function pickSlowest(
  results: readonly NotebookResult[],
  templates: readonly NotebookTemplate[],
  seed: number,
): NotebookTemplate | null {
  void results;
  void templates;
  void seed;
  throw new Error("todo");
}
