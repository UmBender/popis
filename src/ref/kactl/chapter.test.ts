import { describe, expect, it } from "vitest";
import { parseBook, parseChapter } from "./chapter";

// T63 AC-6: topic and section order come from kactl.tex and each chapter.tex.

const BOOK = String.raw`\begin{document}
	\begin{multicols*}{3}
	\kactlchapter{contest}
	\kactlchapter{math}
	% \kactlchapter{removed}
	\kactlchapter{data-structures}
	\end{multicols*}
	\begin{multicols*}{3}
	\kactlchapter{appendix}
	\end{multicols*}
\end{document}
`;

const GRAPH = String.raw`\chapter{Graph}

\section{Fundamentals}
	\kactlimport{BellmanFord.h}
	\kactlimport{FloydWarshall.h}

\section{Network flow}
	\kactlimport{PushRelabel.h}
	% \kactlimport{Dinic.h}

\section{Math}
	\subsection{Number of Spanning Trees}
		Create an $N\times N$ matrix \texttt{mat}.
`;

const CONTEST = String.raw`\chapter{Contest}

\kactlimport[-l rawcpp]{template.cpp}
\kactlimport[-l sh]{.bashrc}
\kactlimport[-l raw]{hash.sh}
`;

const MIXED = String.raw`\chapter{Strings}
\kactlimport{KMP.h}
\section{Later}
  \kactlimport{Zfunc.h}
`;

describe("parseBook", () => {
  it("parseBook lists the chapters in order and skips commented lines", () => {
    expect(parseBook(BOOK)).toEqual(["contest", "math", "data-structures", "appendix"]);
  });

  it("parseBook returns nothing for a file without chapters", () => {
    expect(parseBook("\\begin{document}\\end{document}")).toEqual([]);
  });
});

describe("parseChapter", () => {
  it("parseChapter reads the title, sections and imports and drops empty sections", () => {
    expect(parseChapter(GRAPH)).toEqual({
      title: "Graph",
      sections: [
        { title: "Fundamentals", files: ["BellmanFord.h", "FloydWarshall.h"] },
        { title: "Network flow", files: ["PushRelabel.h"] },
      ],
    });
  });

  it("parseChapter puts imports before any section in an untitled section and reads options", () => {
    expect(parseChapter(CONTEST)).toEqual({
      title: "Contest",
      sections: [{ title: "", files: ["template.cpp", ".bashrc", "hash.sh"] }],
    });
  });

  it("parseChapter keeps the untitled section before the first titled one", () => {
    expect(parseChapter(MIXED).sections).toEqual([
      { title: "", files: ["KMP.h"] },
      { title: "Later", files: ["Zfunc.h"] },
    ]);
  });

  it("parseChapter returns a null title without a chapter command", () => {
    expect(parseChapter("\\kactlimport{A.h}\n")).toEqual({
      title: null,
      sections: [{ title: "", files: ["A.h"] }],
    });
  });
});
