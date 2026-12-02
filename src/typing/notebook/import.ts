import type { NotebookData, NotebookEdition, NotebookExtract, NotebookTemplate } from "./types";

export const NOTEBOOK_REPOSITORY = "https://github.com/GEMPRO-CODE/gempro-notebook";

/** The data committed in `data/notebook.json`. */
export function buildNotebookData(extract: NotebookExtract, commit: string): NotebookData {
  return { source: { repository: NOTEBOOK_REPOSITORY, commit }, templates: extract.templates };
}

function countEdition(templates: readonly NotebookTemplate[], edition: NotebookEdition): number {
  return templates.filter((t) => t.edition === edition).length;
}

/** The report of `docs/architecture/Templates do notebook.md`, in Portuguese. */
export function buildNotebookReport(extract: NotebookExtract, commit: string): string {
  const { templates, warnings } = extract;
  const categories = [...new Set(templates.map((t) => t.category))];

  const categoryRows = categories.map((category) => {
    const own = templates.filter((t) => t.category === category);
    return `| ${category} | ${countEdition(own, "core")} | ${countEdition(own, "extended")} | ${own.length} |`;
  });
  const warningLines =
    warnings.length === 0
      ? ["Nenhum aviso."]
      : warnings.map((w) => `- \`${w.kind}\` \`${w.detail}\` em \`${w.source}\``);

  return [
    "---",
    "tags: [architecture]",
    `source_commit: ${commit}`,
    "---",
    "",
    "# Templates do notebook",
    "",
    "> [!NOTE]",
    "> Gerado por `npm run notebook:import -- <pasta>` (T69). Não edite à mão.",
    "",
    `Templates do GEMPRO Notebook: <${NOTEBOOK_REPOSITORY}>, commit \`${commit}\`. Publicados no site com a concordância do time.`,
    "",
    "## Por edição",
    "",
    "| Edição | Templates |",
    "| --- | ---: |",
    `| core | ${countEdition(templates, "core")} |`,
    `| extended | ${countEdition(templates, "extended")} |`,
    `| total | ${templates.length} |`,
    "",
    "## Por categoria",
    "",
    "| Categoria | core | extended | total |",
    "| --- | ---: | ---: | ---: |",
    ...categoryRows,
    "",
    "## Avisos",
    "",
    ...warningLines,
    "",
  ].join("\n");
}
