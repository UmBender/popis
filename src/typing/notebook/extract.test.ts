import { describe, expect, it } from "vitest";
import { extractNotebook } from "./extract";
import type { NotebookFile, NotebookTemplate } from "./types";

// T69 AC-1: the pure extractor reads the notebook's LaTeX (book.tex and every
// content/<category>/main.tex) and the code between the template markers.

const BOOK = String.raw`\begin{document}
% \input{content/ghost/main}
\section{Contest}
\input{content/contest/main}

\section{Estruturas de Dados}
\input{content/dsa/main.tex}

\ifextended
\section{Subproblemas}
\input{content/problems/main}
\fi

\appendix
\section{Referência}
\input{content/extra/reference}
\end{document}
`;

const CONTEST_MAIN = String.raw`Os resultados devem caber nos tipos usados.

\mintedentry
{template.cpp}
{}
{}
{c++}
{content/contest/template.cpp}

\mintedentry
{.vimrc}
{}
{\texttt{Hash}: hash do texto selecionado.}
{vim}
{content/contest/.vimrc}
`;

const DSA_MAIN = String.raw`\ifextended

\templateentry
{Busca   binária}
{}
{\texttt{binSearch(lo,hi,cond)}:
predicado monótono.}
{dsa/binary-search.cpp}

\fi

\templateentry
{Subset sum}
{\texttt{subSum(x)}: \texttt{p[0]=-1} e \{chaves\}.}
{}
{dsa/fast-subset-sum.cpp}

% \templateentry{Comentado}{}{}{dsa/commented.cpp}
\ifextended
\templateentry{Árvore de Fenwick}{curto}{longo com 50\% e \texttt{\{id,par\}}}{dsa/fenwick-tree.cpp}
\else
\notebookentry{Só no core}{Texto sem código.}{}
\fi

\notebookentry{Fluxo máximo (Dinic)}
{\texttt{flow(s,t)}. \extendedonly{Corte mínimo.}}
{\addtemplate{dsa/dinic.cpp}}

\subsection{Convolução}
\varianttext
{a}
{b}
\subsubsection{FFT}
\addtemplate{dsa/fft.cpp}

\templateentry{Falta}{}{}{dsa/missing.cpp}
\templateentry{Fenwick de novo}{}{}{dsa/fenwick-tree.cpp}

\mintedentry
{Extensões GNU}
{curto}
{ }
{cpp}
{content/dsa/gnu-extensions.cpp}
`;

const PROBLEMS_MAIN = String.raw`\addtemplate{problems/reroot.cpp}

\subsubsection{Dois}
\templateentry{Fenwick 2D}{}{2D}{problems/fenwick-2d.cpp}
`;

const FENWICK_CPP = [
  "#include <vector>",
  "using namespace std;",
  "",
  "// begin template //",
  "struct Fenwick {",
  "\tvector<long long> t;",
  "};",
  "// end template //",
  "",
  "int main() {}",
  "",
].join("\n");

const NOTEBOOK: readonly NotebookFile[] = [
  { path: "content/book.tex", content: BOOK },
  { path: "content/contest/main.tex", content: CONTEST_MAIN },
  {
    path: "content/contest/template.cpp",
    content: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\tcin.tie(0);\n}\n\n",
  },
  { path: "content/contest/.vimrc", content: "set nu\nsyntax on\n" },
  { path: "content/dsa/main.tex", content: DSA_MAIN },
  {
    path: "content/dsa/binary-search.cpp",
    content:
      "#include <bits/stdc++.h>\n// begin template //\nll binSearch() {\n\treturn 0;\n}\n// end template //\n",
  },
  {
    path: "content/dsa/fast-subset-sum.cpp",
    content:
      "// begin template //\nold\n// end template //\n// begin template //\nvi subSum() {}\n// end template //\n",
  },
  {
    path: "content/dsa/commented.cpp",
    content: "// begin template //\nint x;\n// end template //\n",
  },
  { path: "content/dsa/fenwick-tree.cpp", content: FENWICK_CPP },
  { path: "content/dsa/dinic.cpp", content: "// begin template //\nstruct Dinic {};\n" },
  {
    path: "content/dsa/fft.cpp",
    content: "// begin template //\nvoid fft() {}\n// end template //",
  },
  {
    path: "content/dsa/gnu-extensions.cpp",
    content: "#include <ext/pb_ds/assoc_container.hpp>\nusing namespace __gnu_pbds;\n",
  },
  { path: "content/problems/main.tex", content: PROBLEMS_MAIN },
  {
    path: "content/problems/reroot.cpp",
    content: "// begin template //\nvoid reroot() {}\n// end template //\n",
  },
  {
    path: "content/problems/fenwick-2d.cpp",
    content: "// begin template //\nstruct F2 {};\n// end template //\n",
  },
  {
    path: "content/extra/reference.tex",
    content: String.raw`\templateentry{Nunca}{}{}{dsa/fft.cpp}`,
  },
  { path: "content/graph/main.tex", content: String.raw`\templateentry{Fora}{}{}{graph/x.cpp}` },
  { path: "content/graph/x.cpp", content: "int x;\n" },
];

const EXPECTED: readonly NotebookTemplate[] = [
  {
    id: "contest/template.cpp",
    category: "contest",
    title: "template.cpp",
    summary: "",
    edition: "core",
    code: "#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\tcin.tie(0);\n}",
  },
  {
    id: "contest/.vimrc",
    category: "contest",
    title: ".vimrc",
    summary: String.raw`\texttt{Hash}: hash do texto selecionado.`,
    edition: "core",
    code: "set nu\nsyntax on",
  },
  {
    id: "dsa/binary-search.cpp",
    category: "dsa",
    title: "Busca binária",
    summary: String.raw`\texttt{binSearch(lo,hi,cond)}: predicado monótono.`,
    edition: "extended",
    code: "ll binSearch() {\n\treturn 0;\n}",
  },
  {
    id: "dsa/fast-subset-sum.cpp",
    category: "dsa",
    title: "Subset sum",
    summary: String.raw`\texttt{subSum(x)}: \texttt{p[0]=-1} e \{chaves\}.`,
    edition: "core",
    code: "vi subSum() {}",
  },
  {
    id: "dsa/fenwick-tree.cpp",
    category: "dsa",
    title: "Árvore de Fenwick",
    summary: String.raw`longo com 50\% e \texttt{\{id,par\}}`,
    edition: "extended",
    code: "struct Fenwick {\n\tvector<long long> t;\n};",
  },
  {
    id: "dsa/dinic.cpp",
    category: "dsa",
    title: "Fluxo máximo (Dinic)",
    summary: String.raw`\texttt{flow(s,t)}. \extendedonly{Corte mínimo.}`,
    edition: "core",
    code: "struct Dinic {};",
  },
  {
    id: "dsa/fft.cpp",
    category: "dsa",
    title: "FFT",
    summary: "",
    edition: "core",
    code: "void fft() {}",
  },
  {
    id: "dsa/gnu-extensions.cpp",
    category: "dsa",
    title: "Extensões GNU",
    summary: "curto",
    edition: "core",
    code: "#include <ext/pb_ds/assoc_container.hpp>\nusing namespace __gnu_pbds;",
  },
  {
    id: "problems/reroot.cpp",
    category: "problems",
    title: "reroot.cpp",
    summary: "",
    edition: "extended",
    code: "void reroot() {}",
  },
  {
    id: "problems/fenwick-2d.cpp",
    category: "problems",
    title: "Fenwick 2D",
    summary: "2D",
    edition: "extended",
    code: "struct F2 {};",
  },
];

const byId = (templates: readonly NotebookTemplate[], id: string): NotebookTemplate => {
  const found = templates.find((t) => t.id === id);
  if (found === undefined) throw new Error(`no template ${id}`);
  return found;
};

describe("extractNotebook", () => {
  it("extractor returns every template of the book in book order", () => {
    const { templates } = extractNotebook(NOTEBOOK);

    expect(templates).toEqual(EXPECTED);
  });

  it("extractor warns about a missing file and a repeated path without failing", () => {
    const { warnings } = extractNotebook(NOTEBOOK);

    expect(warnings).toEqual([
      { kind: "missing-file", source: "content/dsa/main.tex", detail: "content/dsa/missing.cpp" },
      { kind: "duplicate", source: "content/dsa/main.tex", detail: "content/dsa/fenwick-tree.cpp" },
    ]);
  });

  it("extractor marks entries inside ifextended as extended and the else branch as core", () => {
    const { templates } = extractNotebook(NOTEBOOK);

    expect(byId(templates, "dsa/binary-search.cpp").edition).toBe("extended");
    expect(byId(templates, "dsa/fenwick-tree.cpp").edition).toBe("extended");
    expect(byId(templates, "dsa/fast-subset-sum.cpp").edition).toBe("core");
    expect(templates.map((t) => t.title)).not.toContain("Só no core");
  });

  it("extractor marks a whole category extended when the book gates its input", () => {
    const { templates } = extractNotebook(NOTEBOOK);
    const problems = templates.filter((t) => t.category === "problems");

    expect(problems.map((t) => t.edition)).toEqual(["extended", "extended"]);
  });

  it("extractor keeps the code between the markers and a file without markers whole", () => {
    const { templates } = extractNotebook(NOTEBOOK);

    expect(byId(templates, "dsa/fenwick-tree.cpp").code).toBe(
      "struct Fenwick {\n\tvector<long long> t;\n};",
    );
    expect(byId(templates, "dsa/fast-subset-sum.cpp").code).toBe("vi subSum() {}");
    expect(byId(templates, "dsa/dinic.cpp").code).toBe("struct Dinic {};");
    expect(byId(templates, "contest/.vimrc").code).toBe("set nu\nsyntax on");
  });

  it("extractor ignores commented lines, other inputs and main files outside the book", () => {
    const { templates, warnings } = extractNotebook(NOTEBOOK);
    const ids = templates.map((t) => t.id);

    expect(ids).not.toContain("dsa/commented.cpp");
    expect(ids).not.toContain("graph/x.cpp");
    expect(templates.map((t) => t.title)).not.toContain("Nunca");
    expect(warnings.map((w) => w.detail)).not.toContain("content/ghost/main.tex");
  });

  it("extractor titles a bare addtemplate with the last heading of its own file", () => {
    const { templates } = extractNotebook(NOTEBOOK);

    expect(byId(templates, "dsa/fft.cpp").title).toBe("FFT");
    expect(byId(templates, "problems/reroot.cpp").title).toBe("reroot.cpp");
  });

  it("extractor result does not depend on the order of the input files", () => {
    expect(extractNotebook([...NOTEBOOK].reverse())).toEqual(extractNotebook(NOTEBOOK));
  });

  it("extractor without book.tex returns no template and a missing-file warning", () => {
    const files = NOTEBOOK.filter((f) => f.path !== "content/book.tex");

    expect(extractNotebook(files)).toEqual({
      templates: [],
      warnings: [{ kind: "missing-file", source: "content/book.tex", detail: "content/book.tex" }],
    });
  });

  it("extractor warns about a category whose main.tex is missing", () => {
    const files: NotebookFile[] = [
      { path: "content/book.tex", content: "\\input{content/graph/main}\n" },
    ];

    expect(extractNotebook(files)).toEqual({
      templates: [],
      warnings: [
        { kind: "missing-file", source: "content/book.tex", detail: "content/graph/main.tex" },
      ],
    });
  });

  it("extractor warns about an entry without its arguments and keeps reading", () => {
    const main = String.raw`\templateentry{Quebrado}{a}{b} texto
\templateentry{Aberto}{sem fechar
\templateentry{Bom}{}{}{dsa/ok.cpp}
\mintedentry`;
    const files: NotebookFile[] = [
      { path: "content/book.tex", content: "\\input{content/dsa/main}\n" },
      { path: "content/dsa/main.tex", content: main },
      { path: "content/dsa/ok.cpp", content: "int ok;\n" },
    ];

    const { templates, warnings } = extractNotebook(files);

    expect(templates.map((t) => [t.id, t.title, t.code])).toEqual([
      ["dsa/ok.cpp", "Bom", "int ok;"],
    ]);
    expect(warnings).toEqual([
      { kind: "malformed", source: "content/dsa/main.tex", detail: "\\templateentry" },
      { kind: "malformed", source: "content/dsa/main.tex", detail: "\\templateentry" },
      { kind: "malformed", source: "content/dsa/main.tex", detail: "\\mintedentry" },
    ]);
  });

  it("extractor ignores a stray fi or else and matches only whole control words", () => {
    const main = String.raw`\fi
\else
\templateentry{A}{}{}{dsa/a.cpp}
\ifextended
\ifextended \fi
\fill
\templateentry{B}{}{}{dsa/b.cpp}
\else
\ifextended \templateentry{C}{}{}{dsa/c.cpp} \fi
\templateentry{D}{}{}{dsa/d.cpp}
\fi
\templateentry{E}{}{}{dsa/e.cpp}`;
    const files: NotebookFile[] = [
      { path: "content/book.tex", content: "\\input{content/dsa/main}\n" },
      { path: "content/dsa/main.tex", content: main },
      ...["a", "b", "c", "d", "e"].map((n) => ({
        path: `content/dsa/${n}.cpp`,
        content: `int ${n};`,
      })),
    ];

    const { templates, warnings } = extractNotebook(files);

    expect(templates.map((t) => [t.title, t.edition])).toEqual([
      ["A", "core"],
      ["B", "extended"],
      ["C", "extended"],
      ["D", "core"],
      ["E", "core"],
    ]);
    expect(warnings).toEqual([]);
  });

  it("extractor ignores a notebookentry without addtemplate and reads the code to the end without an end marker", () => {
    const main = String.raw`\notebookentry{Teoria}{Só texto.}{\texttt{x}}
\notebookentry{Com código}{Resumo}{antes \addtemplate{dsa/k.cpp} depois}`;
    const files: NotebookFile[] = [
      { path: "content/book.tex", content: "\\input{content/dsa/main}\n" },
      { path: "content/dsa/main.tex", content: main },
      { path: "content/dsa/k.cpp", content: "head\n// begin template //\n\tint k;\n\n" },
    ];

    const { templates } = extractNotebook(files);

    expect(templates).toEqual([
      {
        id: "dsa/k.cpp",
        category: "dsa",
        title: "Com código",
        summary: "Resumo",
        edition: "core",
        code: "int k;",
      },
    ]);
  });
});
