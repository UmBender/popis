import { describe, expect, it } from "vitest";
import { buildNotebookData, buildNotebookReport, NOTEBOOK_REPOSITORY } from "./import";
import type { NotebookExtract } from "./types";

// T69 AC-2: the import assembles the committed data (with the source commit
// and the repository link) and the report of docs/architecture/Templates do notebook.md.

const COMMIT = "97f9028f4127176272cfd14bd679506592c73b88";

const EXTRACT: NotebookExtract = {
  templates: [
    {
      id: "contest/template.cpp",
      category: "contest",
      title: "template.cpp",
      summary: "",
      edition: "core",
      code: "int main() {}",
    },
    {
      id: "math/powm.cpp",
      category: "math",
      title: "Exponenciação",
      summary: "$O(\\log e)$",
      edition: "core",
      code: "ll powm() {}",
    },
    {
      id: "dsa/fenwick-tree.cpp",
      category: "dsa",
      title: "Árvore de Fenwick",
      summary: "BIT",
      edition: "extended",
      code: "struct F {};",
    },
    {
      id: "dsa/fft.cpp",
      category: "dsa",
      title: "FFT",
      summary: "",
      edition: "core",
      code: "void fft() {}",
    },
  ],
  warnings: [
    { kind: "missing-file", source: "content/dsa/main.tex", detail: "content/dsa/missing.cpp" },
    { kind: "malformed", source: "content/graph/main.tex", detail: "\\templateentry" },
  ],
};

const EMPTY: NotebookExtract = { templates: [], warnings: [] };

describe("notebook import", () => {
  it("repository link points to the GEMPRO notebook", () => {
    expect(NOTEBOOK_REPOSITORY).toBe("https://github.com/GEMPRO-CODE/gempro-notebook");
  });

  it("data carries the source commit, the repository link and the templates in order", () => {
    const data = buildNotebookData(EXTRACT, COMMIT);

    expect(data).toEqual({
      source: { repository: NOTEBOOK_REPOSITORY, commit: COMMIT },
      templates: EXTRACT.templates,
    });
    expect(Object.keys(data)).toEqual(["source", "templates"]);
    expect(Object.keys(data.source)).toEqual(["repository", "commit"]);
  });

  it("data leaves the warnings out", () => {
    expect(JSON.stringify(buildNotebookData(EXTRACT, COMMIT))).not.toContain("missing.cpp");
  });

  it("report counts templates by edition and category and lists the warnings with the credit", () => {
    const report = buildNotebookReport(EXTRACT, COMMIT);

    expect(report).toBe(
      [
        "---",
        "tags: [architecture]",
        `source_commit: ${COMMIT}`,
        "---",
        "",
        "# Templates do notebook",
        "",
        "> [!NOTE]",
        "> Gerado por `npm run notebook:import -- <pasta>` (T69). Não edite à mão.",
        "",
        `Templates do GEMPRO Notebook: <https://github.com/GEMPRO-CODE/gempro-notebook>, commit \`${COMMIT}\`. Publicados no site com a concordância do time.`,
        "",
        "## Por edição",
        "",
        "| Edição | Templates |",
        "| --- | ---: |",
        "| core | 3 |",
        "| extended | 1 |",
        "| total | 4 |",
        "",
        "## Por categoria",
        "",
        "| Categoria | core | extended | total |",
        "| --- | ---: | ---: | ---: |",
        "| contest | 1 | 0 | 1 |",
        "| math | 1 | 0 | 1 |",
        "| dsa | 1 | 1 | 2 |",
        "",
        "## Avisos",
        "",
        "- `missing-file` `content/dsa/missing.cpp` em `content/dsa/main.tex`",
        "- `malformed` `\\templateentry` em `content/graph/main.tex`",
        "",
      ].join("\n"),
    );
  });

  it("report without warnings says so and keeps empty tables", () => {
    const report = buildNotebookReport(EMPTY, COMMIT);

    expect(report).toContain("| core | 0 |\n| extended | 0 |\n| total | 0 |\n");
    expect(report).toContain(
      "| Categoria | core | extended | total |\n| --- | ---: | ---: | ---: |\n\n## Avisos\n\nNenhum aviso.\n",
    );
    expect(report.endsWith("Nenhum aviso.\n")).toBe(true);
  });

  it("same extract and commit give the same data and report", () => {
    const copy: NotebookExtract = JSON.parse(JSON.stringify(EXTRACT)) as NotebookExtract;

    expect(buildNotebookReport(copy, COMMIT)).toBe(buildNotebookReport(EXTRACT, COMMIT));
    expect(JSON.stringify(buildNotebookData(copy, COMMIT))).toBe(
      JSON.stringify(buildNotebookData(EXTRACT, COMMIT)),
    );
  });
});
