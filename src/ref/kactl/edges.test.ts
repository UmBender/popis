import { describe, expect, it } from "vitest";
import { parseHeader } from "./header";
import { importKactl } from "./import";

describe("KACTL edge cases", () => {
  it("parseHeader reads a script made only of comments to the end", () => {
    const header = parseHeader("# License: CC0\n# Description: hashes a file", "sh");

    expect(header).toEqual({ License: "CC0", Description: "hashes a file" });
  });

  it("importKactl drops a section whose files are all missing", () => {
    const files = [
      { path: "kactl.tex", content: "\\kactlchapter{graph}" },
      {
        path: "graph/chapter.tex",
        content: "\\section{Gone}\n\\kactlimport{Gone.h}\n\\section{Flow}\n\\kactlimport{Dinic.h}",
      },
      { path: "graph/Dinic.h", content: "/**\n * License: CC0\n */\nint x;" },
    ];

    const data = importKactl(files, "abc", {});

    expect(data.topics[0]?.sections.map((s) => s.title)).toEqual(["Flow"]);
  });
});
