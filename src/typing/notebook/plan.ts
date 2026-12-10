import { createRng } from "../../core/rng";
import { CONTEST_START_RESULT_ID, type NotebookResult } from "../../storage/notebook";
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
  return edition === "extended" ? [...templates] : templates.filter((t) => t.edition === "core");
}

/** Categories in the order of their first template. */
export function categoriesOf(templates: readonly NotebookTemplate[]): string[] {
  return [...new Set(templates.map((t) => t.category))];
}

/** Templates whose title, id or summary hold every word of `query`, ignoring case. */
export function searchTemplates(
  templates: readonly NotebookTemplate[],
  query: string,
): NotebookTemplate[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...templates];
  return templates.filter((t) => {
    const hay = `${plainLatex(t.title)} ${t.id} ${plainLatex(t.summary)}`.toLowerCase();
    return words.every((w) => hay.includes(w));
  });
}

/** LaTeX of a title or summary as plain text: `\texttt{x}` becomes `x`, `$` goes. */
export function plainLatex(text: string): string {
  return text.replace(/\\texttt\{([^{}]*)\}/g, "$1").replace(/\$/g, "");
}

/** The three contest files; throws naming the one that is missing. */
export function contestStart(templates: readonly NotebookTemplate[]): NotebookTemplate[] {
  return CONTEST_START_IDS.map((id) => {
    const found = templates.find((t) => t.id === id);
    if (found === undefined) throw new Error(`contest start file missing: ${id}`);
    return found;
  });
}

/** Ids of the `n` templates with the lowest best CPM (the contest start is not one). */
export function slowestIds(results: readonly NotebookResult[], n = 5): string[] {
  const best = new Map<string, number>();
  for (const r of results) {
    if (r.templateId === CONTEST_START_RESULT_ID) continue;
    best.set(r.templateId, Math.max(best.get(r.templateId) ?? 0, r.cpm));
  }
  return [...best.entries()]
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map(([id]) => id);
}

/** One of the slowest templates listed in `templates`, drawn from `seed`; null with no history. */
export function pickSlowest(
  results: readonly NotebookResult[],
  templates: readonly NotebookTemplate[],
  seed: number,
): NotebookTemplate | null {
  const byId = new Map(templates.map((t) => [t.id, t]));
  const slowest = slowestIds(
    results.filter((r) => byId.has(r.templateId)),
    5,
  ).map((id) => byId.get(id) as NotebookTemplate);
  if (slowest.length === 0) return null;
  return createRng(seed).pick(slowest);
}
