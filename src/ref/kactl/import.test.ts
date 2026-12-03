import { describe, expect, it } from "vitest";
import {
  CODE_EXTENSIONS,
  entryId,
  entryName,
  importKactl,
  isCodeFile,
  OTHER_SECTION,
  TOPIC_TITLES,
} from "./import";
import type { KactlData, SourceFile } from "./model";

// T63 AC-6: topics, sections, ids and entries built from a small fixture of the clone.

const COMMIT = "abc123";
const BLOB = `https://github.com/kth-competitive-programming/kactl/blob/${COMMIT}/content/`;

const FILES: readonly SourceFile[] = [
  {
    path: "kactl.tex",
    content: String.raw`\kactlchapter{contest}
\kactlchapter{math}
% \kactlchapter{zeta}
\kactlchapter{graph}
`,
  },
  {
    path: "contest/chapter.tex",
    content: String.raw`\chapter{Contest}
\kactlimport[-l rawcpp]{template.cpp}
\kactlimport[-l raw]{troubleshoot.txt}
`,
  },
  { path: "contest/template.cpp", content: "#include <bits/stdc++.h>\nint main() {}\n" },
  { path: "contest/troubleshoot.txt", content: "Pre-submit: write a few simple test cases.\n" },
  {
    path: "math/chapter.tex",
    content: String.raw`\chapter{Mathematics}` + "\n\\section{Equations}\n",
  },
  {
    path: "graph/chapter.tex",
    content: String.raw`\chapter{Graph}
\section{Fundamentals}
	\kactlimport{FloydWarshall.h}
	\kactlimport{Missing.h}
\section{Network flow}
	% \kactlimport{Dinic.h}
	\kactlimport{MinCut.h}
	\kactlimport{FloydWarshall.h}
`,
  },
  {
    path: "graph/FloydWarshall.h",
    content: [
      "/**",
      " * Author: Simon Lindholm",
      " * Date: 2016-12-15",
      " * License: CC0",
      " * Source: http://example.org",
      String.raw` * Description: All pairs. Uses $m[i][j] = \texttt{inf}$.`,
      " * Time: O(N^3)",
      " */",
      "#pragma once",
      "",
      "const ll inf = 1LL << 62;",
      "",
    ].join("\n"),
  },
  {
    path: "graph/Dinic.h",
    content:
      '/**\n * Author: chilli\n * License: CC0\n * Description: Flow.\n */\n#pragma once\n#include "Graph.h"\nstruct Dinic {};\n',
  },
  {
    path: "graph/MinCut.h",
    content: "/**\n * Author: someone\n * Description: Cut.\n */\nint cut;\n",
  },
  {
    path: "graph/BadLicense.h",
    content: "/**\n * Author: X\n * License: GPL\n * Description: Copyleft.\n */\nint bad;\n",
  },
  { path: "tex/preprocessor.py", content: "# License: CC0\nprint(1)\n" },
  {
    path: "zeta/Extra.h",
    content: [
      "/**",
      " * Author: X",
      " * License:   CC0  ",
      String.raw` * Description: \vspace{2mm}`,
      " * Usage: Extra e;",
      " * Memory: O(n)",
      " * Status: tested",
      " */",
      "int e;",
    ].join("\n"),
  },
];

const BLURBS: Readonly<Record<string, string>> = {
  "contest/template.cpp": "Modelo de arquivo.",
  "graph/MinCut.h": "Corte mínimo.",
  "graph/BadLicense.h": "Licença estranha.",
};

const EXPECTED: KactlData = {
  commit: COMMIT,
  topics: [
    {
      id: "contest",
      title: "Prova",
      sections: [
        {
          title: "",
          entries: [
            {
              kind: "link",
              id: "template-cpp",
              name: "template.cpp",
              path: "contest/template.cpp",
              topic: "contest",
              url: `${BLOB}contest/template.cpp`,
              reason: "missing",
              blurb: "Modelo de arquivo.",
            },
          ],
        },
      ],
    },
    {
      id: "graph",
      title: "Grafos",
      sections: [
        {
          title: "Fundamentals",
          entries: [
            {
              kind: "full",
              id: "floydwarshall",
              name: "FloydWarshall",
              path: "graph/FloydWarshall.h",
              topic: "graph",
              url: `${BLOB}graph/FloydWarshall.h`,
              license: "CC0",
              licenseField: "CC0",
              notice: null,
              author: "Simon Lindholm",
              date: "2016-12-15",
              source: "http://example.org",
              description: "All pairs. Uses m[i][j] = inf.",
              time: "O(N^3)",
              includes: [],
              code: "const ll inf = 1LL << 62;",
            },
          ],
        },
        {
          title: "Network flow",
          entries: [
            {
              kind: "link",
              id: "mincut",
              name: "MinCut",
              path: "graph/MinCut.h",
              topic: "graph",
              url: `${BLOB}graph/MinCut.h`,
              reason: "missing",
              blurb: "Corte mínimo.",
            },
          ],
        },
        {
          title: "Outros",
          entries: [
            {
              kind: "link",
              id: "badlicense",
              name: "BadLicense",
              path: "graph/BadLicense.h",
              topic: "graph",
              url: `${BLOB}graph/BadLicense.h`,
              reason: "unrecognised",
              blurb: "Licença estranha.",
            },
            {
              kind: "full",
              id: "dinic",
              name: "Dinic",
              path: "graph/Dinic.h",
              topic: "graph",
              url: `${BLOB}graph/Dinic.h`,
              license: "CC0",
              licenseField: "CC0",
              notice: null,
              author: "chilli",
              description: "Flow.",
              includes: ["Graph.h"],
              code: "struct Dinic {};",
            },
          ],
        },
      ],
    },
    {
      id: "tex",
      title: "Ferramentas",
      sections: [
        {
          title: "Outros",
          entries: [
            {
              kind: "full",
              id: "preprocessor-py",
              name: "preprocessor.py",
              path: "tex/preprocessor.py",
              topic: "tex",
              url: `${BLOB}tex/preprocessor.py`,
              license: "CC0",
              licenseField: "CC0",
              notice: null,
              includes: [],
              code: "# License: CC0\nprint(1)",
            },
          ],
        },
      ],
    },
    {
      id: "zeta",
      title: "zeta",
      sections: [
        {
          title: "Outros",
          entries: [
            {
              kind: "full",
              id: "extra",
              name: "Extra",
              path: "zeta/Extra.h",
              topic: "zeta",
              url: `${BLOB}zeta/Extra.h`,
              license: "CC0",
              licenseField: "CC0",
              notice: null,
              author: "X",
              usage: "Extra e;",
              memory: "O(n)",
              status: "tested",
              includes: [],
              code: "int e;",
            },
          ],
        },
      ],
    },
  ],
};

const entries = (data: KactlData) =>
  data.topics.flatMap((t) => t.sections.flatMap((s) => s.entries));

describe("importKactl", () => {
  it("importKactl builds topics, sections and entries from the clone", () => {
    expect(importKactl(FILES, COMMIT, BLURBS)).toEqual(EXPECTED);
  });

  it("importKactl writes entry keys in the documented order", () => {
    const [template, floyd, , , dinic, , extra] = entries(importKactl(FILES, COMMIT, BLURBS));
    expect(Object.keys(template ?? {})).toEqual([
      "kind",
      "id",
      "name",
      "path",
      "topic",
      "url",
      "reason",
      "blurb",
    ]);
    expect(Object.keys(floyd ?? {})).toEqual([
      "kind",
      "id",
      "name",
      "path",
      "topic",
      "url",
      "license",
      "licenseField",
      "notice",
      "author",
      "date",
      "source",
      "description",
      "time",
      "includes",
      "code",
    ]);
    expect(Object.keys(dinic ?? {})).toEqual([
      "kind",
      "id",
      "name",
      "path",
      "topic",
      "url",
      "license",
      "licenseField",
      "notice",
      "author",
      "description",
      "includes",
      "code",
    ]);
    expect(Object.keys(extra ?? {})).toEqual([
      "kind",
      "id",
      "name",
      "path",
      "topic",
      "url",
      "license",
      "licenseField",
      "notice",
      "author",
      "usage",
      "memory",
      "status",
      "includes",
      "code",
    ]);
  });

  it("importKactl returns the same data for the same files", () => {
    const first = JSON.stringify(importKactl(FILES, COMMIT, BLURBS));
    expect(JSON.stringify(importKactl(FILES, COMMIT, BLURBS))).toBe(first);
  });

  it("importKactl ignores the order of the input files", () => {
    const reversed = [...FILES].reverse();
    expect(JSON.stringify(importKactl(reversed, COMMIT, BLURBS))).toBe(
      JSON.stringify(importKactl(FILES, COMMIT, BLURBS)),
    );
  });

  it("importKactl attaches the notice a licence requires", () => {
    const files: readonly SourceFile[] = [
      { path: "kactl.tex", content: "\\kactlchapter{geometry}\n" },
      {
        path: "geometry/FastDelaunay.h",
        content: "/**\n * Author: P\n * License: MIT\n * Description: D.\n */\nint d;\n",
      },
      {
        path: "geometry/HullDiameter.h",
        content:
          "/**\n * Author: O\n * License: Boost Software License\n * Description: H.\n */\nint h;\n",
      },
      {
        path: "geometry/Simplex.h",
        content: "/**\n * Author: S\n * License: MIT\n * Description: S.\n */\nint s;\n",
      },
      {
        path: "geometry/FST.h",
        content:
          "/**\n * Author: L\n * License: GNU Free Documentation License 1.2\n * Description: F.\n */\nint f;\n",
      },
      {
        path: "geometry/Union.h",
        content: "/**\n * Author: U\n * License: Unknown\n * Description: U.\n */\nint u;\n",
      },
    ];
    const blurbs = { "geometry/Simplex.h": "Simplex.", "geometry/Union.h": "União." };
    const byName = new Map(entries(importKactl(files, COMMIT, blurbs)).map((e) => [e.name, e]));
    expect(byName.get("FastDelaunay")).toMatchObject({
      kind: "full",
      license: "MIT",
      notice: "MIT-delaunay-triangulation",
    });
    expect(byName.get("HullDiameter")).toMatchObject({
      kind: "full",
      license: "BSL-1.0",
      notice: "BSL-1.0",
    });
    expect(byName.get("FST")).toMatchObject({
      kind: "full",
      license: "GFDL-1.2",
      notice: "GFDL-1.2",
      licenseField: "GNU Free Documentation License 1.2",
    });
    expect(byName.get("Simplex")).toEqual({
      kind: "link",
      id: "simplex",
      name: "Simplex",
      path: "geometry/Simplex.h",
      topic: "geometry",
      url: `${BLOB}geometry/Simplex.h`,
      reason: "unconfirmed",
      blurb: "Simplex.",
    });
    expect(byName.get("Union")).toMatchObject({ kind: "link", reason: "unknown" });
  });

  it("importKactl fails without kactl.tex", () => {
    expect(() => importKactl(FILES.slice(1), COMMIT, BLURBS)).toThrow("missing kactl.tex");
  });

  it("importKactl fails when a link-only file has no blurb", () => {
    const rest = Object.fromEntries(Object.entries(BLURBS).filter(([k]) => k !== "graph/MinCut.h"));
    expect(() => importKactl(FILES, COMMIT, rest)).toThrow("missing blurb for graph/MinCut.h");
  });

  it("importKactl fails on a blurb for a published or absent file", () => {
    expect(() => importKactl(FILES, COMMIT, { ...BLURBS, "graph/Dinic.h": "x" })).toThrow(
      "unused blurb for graph/Dinic.h",
    );
    expect(() => importKactl(FILES, COMMIT, { ...BLURBS, "graph/Nope.h": "x" })).toThrow(
      "unused blurb for graph/Nope.h",
    );
  });

  it("importKactl fails on two files with the same id in a topic", () => {
    const files = [
      ...FILES,
      {
        path: "graph/floydwarshall.h",
        content: "/**\n * Author: Y\n * License: CC0\n */\nint y;\n",
      },
    ];
    expect(() => importKactl(files, COMMIT, BLURBS)).toThrow("duplicate id graph/floydwarshall");
  });
});

// T71 AC-3: the importer publishes the permitted files it is given (ADR-T71-1).

describe("importKactl with the maintainer permission", () => {
  const PERMITTED = ["contest/template.cpp", "graph/MinCut.h"];
  const REST = { "graph/BadLicense.h": "Licença estranha." };

  it("importKactl publishes permitted files without a licence as maintainer-permission", () => {
    const byPath = new Map(
      entries(importKactl(FILES, COMMIT, REST, PERMITTED)).map((e) => [e.path, e]),
    );
    expect(byPath.get("contest/template.cpp")).toEqual({
      kind: "full",
      id: "template-cpp",
      name: "template.cpp",
      path: "contest/template.cpp",
      topic: "contest",
      url: `${BLOB}contest/template.cpp`,
      license: "maintainer-permission",
      licenseField: "",
      notice: null,
      includes: ["bits/stdc++.h"],
      code: "int main() {}",
    });
    const minCut = byPath.get("graph/MinCut.h");
    expect(minCut).toEqual({
      kind: "full",
      id: "mincut",
      name: "MinCut",
      path: "graph/MinCut.h",
      topic: "graph",
      url: `${BLOB}graph/MinCut.h`,
      license: "maintainer-permission",
      licenseField: "",
      notice: null,
      author: "someone",
      description: "Cut.",
      includes: [],
      code: "int cut;",
    });
    expect(Object.keys(minCut ?? {})).toEqual([
      "kind",
      "id",
      "name",
      "path",
      "topic",
      "url",
      "license",
      "licenseField",
      "notice",
      "author",
      "description",
      "includes",
      "code",
    ]);
    expect(byPath.get("graph/BadLicense.h")).toMatchObject({
      kind: "link",
      reason: "unrecognised",
      blurb: "Licença estranha.",
    });
    expect(byPath.get("graph/Dinic.h")).toMatchObject({ kind: "full", license: "CC0" });
  });

  it("importKactl keeps the licence field of a permitted file trimmed", () => {
    const files: readonly SourceFile[] = [
      { path: "kactl.tex", content: "\\kactlchapter{strings}\n" },
      {
        path: "strings/SuffixArray.h",
        content: "/**\n * Author: A\n * License:  Unknown  \n * Description: S.\n */\nint sa;\n",
      },
      {
        path: "strings/Simplex.h",
        content:
          "/**\n * Author: S\n * Source: Stanford Notebook\n * License: MIT\n */\n#pragma once\nint lp;\n",
      },
    ];
    const permitted = ["strings/SuffixArray.h", "strings/Simplex.h"];
    const byName = new Map(
      entries(importKactl(files, COMMIT, {}, permitted)).map((e) => [e.name, e]),
    );
    expect(byName.get("SuffixArray")).toMatchObject({
      kind: "full",
      license: "maintainer-permission",
      licenseField: "Unknown",
      notice: null,
      code: "int sa;",
    });
    expect(byName.get("Simplex")).toMatchObject({
      kind: "full",
      license: "maintainer-permission",
      licenseField: "MIT",
      notice: null,
      author: "S",
      source: "Stanford Notebook",
      code: "int lp;",
    });
  });

  it("importKactl without the permitted list keeps those files link-only", () => {
    expect(importKactl(FILES, COMMIT, BLURBS, [])).toEqual(EXPECTED);
    expect(importKactl(FILES, COMMIT, BLURBS)).toEqual(EXPECTED);
  });

  it("importKactl fails on a blurb for a permitted file", () => {
    expect(() => importKactl(FILES, COMMIT, BLURBS, PERMITTED)).toThrow(
      "unused blurb for contest/template.cpp",
    );
  });

  it("importKactl still requires a blurb for a file without licence outside the list", () => {
    expect(() => importKactl(FILES, COMMIT, {}, ["contest/template.cpp"])).toThrow(
      "missing blurb for graph/MinCut.h",
    );
  });
});

describe("import helpers", () => {
  it("isCodeFile accepts the five code extensions and skips dot files and others", () => {
    expect(CODE_EXTENSIONS).toEqual(["h", "cpp", "py", "sh", "java"]);
    for (const path of [
      "graph/Dinic.h",
      "contest/template.cpp",
      "tex/preprocessor.py",
      "contest/hash.sh",
      "number-theory/Euclid.java",
    ]) {
      expect(isCodeFile(path), path).toBe(true);
    }
    for (const path of [
      "contest/.bashrc",
      "contest/.vimrc",
      "x/.hidden.h",
      "contest/troubleshoot.txt",
      "graph/chapter.tex",
      "kactl.tex",
      "x/README",
      "x/file.hpp",
    ]) {
      expect(isCodeFile(path), path).toBe(false);
    }
  });

  it("entryName drops only the .h extension", () => {
    expect(entryName("Dinic.h")).toBe("Dinic");
    expect(entryName("MatrixInverse-mod.h")).toBe("MatrixInverse-mod");
    expect(entryName("template.cpp")).toBe("template.cpp");
    expect(entryName("Euclid.java")).toBe("Euclid.java");
    expect(entryName("hash.sh")).toBe("hash.sh");
  });

  it("entryId lower-cases names and turns dots into dashes", () => {
    expect(entryId("Dinic")).toBe("dinic");
    expect(entryId("template.cpp")).toBe("template-cpp");
    expect(entryId("MatrixInverse-mod")).toBe("matrixinverse-mod");
    expect(entryId("2sat")).toBe("2sat");
    expect(entryId("Euclid.java")).toBe("euclid-java");
  });

  it("entryId rejects names outside letters, digits, dots and dashes", () => {
    expect(() => entryId("a b")).toThrow();
    expect(() => entryId("Ünï")).toThrow();
    expect(() => entryId("a_b")).toThrow();
    expect(() => entryId("")).toThrow();
  });

  it("topic titles are Portuguese and the leftover section is Outros", () => {
    expect(TOPIC_TITLES).toEqual({
      contest: "Prova",
      math: "Matemática",
      "data-structures": "Estruturas de dados",
      numerical: "Numérico",
      "number-theory": "Teoria dos números",
      combinatorial: "Combinatória",
      graph: "Grafos",
      geometry: "Geometria",
      strings: "Strings",
      various: "Diversos",
      appendix: "Apêndice",
      tex: "Ferramentas",
    });
    expect(OTHER_SECTION).toBe("Outros");
  });
});
