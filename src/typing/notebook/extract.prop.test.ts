import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { extractNotebook } from "./extract";
import type { NotebookFile } from "./types";

// T69 AC-1/AC-2: extraction is a pure function of the notebook's files, so
// importing the same commit twice writes the same data.

const CATEGORIES = ["contest", "math", "dsa"] as const;

interface Entry {
  readonly category: (typeof CATEGORIES)[number];
  readonly name: string;
  readonly extended: boolean;
  readonly hasFile: boolean;
}

const entries = fc.uniqueArray(
  fc.record({
    category: fc.constantFrom(...CATEGORIES),
    name: fc.stringMatching(/^[a-z]{1,8}$/),
    extended: fc.boolean(),
    hasFile: fc.boolean(),
  }),
  { selector: (e) => e.name, maxLength: 12 },
);

function notebookFiles(list: readonly Entry[]): NotebookFile[] {
  const book = CATEGORIES.map((c) => `\\section{${c}}\n\\input{content/${c}/main}\n`).join("\n");
  const files: NotebookFile[] = [{ path: "content/book.tex", content: book }];
  for (const category of CATEGORIES) {
    const main = list
      .filter((e) => e.category === category)
      .map((e) => {
        const entry = `\\templateentry{T ${e.name}}{}{S ${e.name}}{${category}/${e.name}.cpp}\n`;
        return e.extended ? `\\ifextended\n${entry}\\fi\n` : entry;
      })
      .join("\n");
    files.push({ path: `content/${category}/main.tex`, content: main });
  }
  for (const e of list.filter((x) => x.hasFile)) {
    files.push({
      path: `content/${e.category}/${e.name}.cpp`,
      content: `#include <bits/stdc++.h>\n// begin template //\nint ${e.name};\n// end template //\n`,
    });
  }
  return files;
}

const notebooks = entries.chain((list) => {
  const files = notebookFiles(list);
  return fc.tuple(
    fc.constant(list),
    fc.constant(files),
    fc.shuffledSubarray(files, { minLength: files.length }),
  );
});

describe("extractNotebook properties", () => {
  it("extraction does not depend on the order of the input files", () => {
    fc.assert(
      fc.property(notebooks, ([, files, shuffled]) => {
        expect(extractNotebook(shuffled)).toEqual(extractNotebook(files));
      }),
    );
  });

  it("every entry with a file becomes one template, in book order, with its edition", () => {
    fc.assert(
      fc.property(notebooks, ([list, files]) => {
        const expected = CATEGORIES.flatMap((c) =>
          list
            .filter((e) => e.category === c && e.hasFile)
            .map((e) => ({
              id: `${c}/${e.name}.cpp`,
              category: c,
              title: `T ${e.name}`,
              summary: `S ${e.name}`,
              edition: e.extended ? "extended" : "core",
              code: `int ${e.name};`,
            })),
        );

        const { templates } = extractNotebook(files);

        expect(templates).toEqual(expected);
      }),
    );
  });

  it("every entry without a file becomes one missing-file warning", () => {
    fc.assert(
      fc.property(notebooks, ([list, files]) => {
        const missing = CATEGORIES.flatMap((c) =>
          list
            .filter((e) => e.category === c && !e.hasFile)
            .map((e) => ({
              kind: "missing-file",
              source: `content/${c}/main.tex`,
              detail: `content/${c}/${e.name}.cpp`,
            })),
        );

        expect(extractNotebook(files).warnings).toEqual(missing);
      }),
    );
  });
});
