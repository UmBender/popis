import { describe, expect, it } from "vitest";
import { joinEntry } from "./join";
import type { EntryDraft } from "./model";

// T62 AC-1: a draft joins its section, language, output and example outputs (ADR-T62-1).

const DRAFT: EntryDraft = {
  id: "demo",
  title: "demo",
  signature: "demo()",
  example: "cout << 1;",
  pitfalls: ["Nada."],
  tags: ["demo"],
};

describe("joinEntry", () => {
  it("joinEntry adds lang, section and the recorded output", () => {
    const entry = joinEntry(DRAFT, "cpp", "types", { demo: "1\n", other: "2\n" }, {});
    expect(entry).toEqual({ ...DRAFT, lang: "cpp", section: "types", output: "1\n" });
  });

  it("joinEntry leaves examples out when the draft has none", () => {
    const entry = joinEntry(DRAFT, "py", "io", { demo: "1\n" }, { demo: ["x\n"] });
    expect(Object.hasOwn(entry, "examples")).toBe(false);
    expect(entry.lang).toBe("py");
  });

  it("joinEntry gives each example its recorded output in order", () => {
    const draft: EntryDraft = {
      ...DRAFT,
      when: "Sempre.",
      explain: "Imprime.",
      examples: [
        { title: "um", code: "int main() {}" },
        { title: "dois", code: "int main() { int x; cin >> x; }", input: "5\n" },
      ],
    };
    const entry = joinEntry(draft, "cpp", "types", { demo: "1\n" }, { demo: ["a\n", "b\n"] });
    expect(entry.examples).toEqual([
      { title: "um", code: "int main() {}", output: "a\n" },
      { title: "dois", code: "int main() { int x; cin >> x; }", input: "5\n", output: "b\n" },
    ]);
    expect(entry.when).toBe("Sempre.");
    expect(entry.explain).toBe("Imprime.");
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
    expect(entry.examples?.map((x) => x.output)).toEqual(["a\n", ""]);
  });
});
