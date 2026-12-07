import { describe, expect, it } from "vitest";
import { joinEntry } from "./join";
import type { EntryDraft } from "./model";

// T62 AC-1 & T101 AC-1: a draft joins its section, language, output, example outputs and annotations.

const DRAFT: EntryDraft = {
  id: "demo",
  title: "demo",
  signature: "demo()",
  when: "Sempre.",
  example: "cout << 1;",
  examples: [{ title: "um", code: "int main() {}" }],
  explain: "Imprime.",
  pitfalls: ["Nada."],
  tags: ["demo"],
};

describe("joinEntry", () => {
  it("joinEntry adds lang, section and the recorded output", () => {
    const entry = joinEntry(
      DRAFT,
      "cpp",
      "types",
      { demo: "1\n", other: "2\n" },
      { demo: ["a\n"] },
    );
    expect(entry).toEqual({
      ...DRAFT,
      lang: "cpp",
      section: "types",
      output: "1\n",
      examples: [{ title: "um", code: "int main() {}", output: "a\n" }],
    });
  });

  it("joinEntry handles an empty examples list", () => {
    const emptyDraft: EntryDraft = { ...DRAFT, examples: [] };
    const entry = joinEntry(emptyDraft, "py", "io", { demo: "1\n" }, { demo: ["x\n"] });
    expect(entry.examples).toEqual([]);
    expect(entry.lang).toBe("py");
  });

  it("joinEntry gives each example its recorded output and preserves annotations", () => {
    const visuals = [
      {
        kind: "steps",
        title: "Passo a passo",
        columns: ["Passo", "Valor"],
        rows: [{ cells: ["init", { text: "0", code: true }] }],
      },
    ] as const;
    const draft: EntryDraft = {
      ...DRAFT,
      visuals,
      examples: [
        {
          title: "um",
          code: "int main() {}",
          explain: "Sem entrada.",
          annotations: [{ code: "int main()", note: "Função principal." }],
        },
        {
          title: "dois",
          code: "int main() { int x; cin >> x; }",
          input: "5\n",
        },
      ],
    };
    const entry = joinEntry(draft, "cpp", "types", { demo: "1\n" }, { demo: ["a\n", "b\n"] });
    expect(entry.examples).toEqual([
      {
        title: "um",
        code: "int main() {}",
        output: "a\n",
        explain: "Sem entrada.",
        annotations: [{ code: "int main()", note: "Função principal." }],
      },
      { title: "dois", code: "int main() { int x; cin >> x; }", input: "5\n", output: "b\n" },
    ]);
    expect(entry.when).toBe("Sempre.");
    expect(entry.explain).toBe("Imprime.");
    expect(entry.visuals).toEqual(visuals);
  });

  it("joinEntry gives a missing output an empty string", () => {
    const draft: EntryDraft = {
      ...DRAFT,
      examples: [
        { title: "um", code: "a" },
        { title: "dois", code: "b" },
      ],
    };
    const entry = joinEntry(draft, "cpp", "types", {}, { demo: ["a\n"] });
    expect(entry.output).toBe("");
    expect(entry.examples.map((x) => x.output)).toEqual(["a\n", ""]);
  });
});
