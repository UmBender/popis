import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, expectTypeOf, it } from "vitest";
import { ARCHETYPES, GROUPS, type LibraryDraft, type LibraryEntry } from "./model";

describe("library model", () => {
  it("library model lists the seven groups in page order", () => {
    expect(GROUPS).toEqual([
      "infra",
      "structures",
      "graphs",
      "math",
      "strings",
      "geometry",
      "techniques",
    ]);
  });

  it("library model lists the five archetypes", () => {
    expect(ARCHETYPES).toEqual(["structure", "algorithm", "language", "math", "infra"]);
  });

  it("LibraryEntry carries every field of the entry standard", () => {
    expectTypeOf<keyof LibraryEntry>().toEqualTypeOf<
      | "id"
      | "group"
      | "title"
      | "archetype"
      | "origin"
      | "author"
      | "date"
      | "code"
      | "when"
      | "whenNot"
      | "io"
      | "complexity"
      | "example"
      | "output"
      | "visuals"
      | "pitfalls"
      | "verify"
      | "stress"
    >();
    expectTypeOf<LibraryEntry["complexity"]>().toEqualTypeOf<{
      readonly time: string;
      readonly memory: string;
    }>();
    expectTypeOf<LibraryEntry["example"]>().toEqualTypeOf<{
      readonly title: string;
      readonly code: string;
      readonly input?: string;
    }>();
    expectTypeOf<keyof LibraryDraft>().toEqualTypeOf<Exclude<keyof LibraryEntry, "output">>();
  });

  it("library licence is MIT", () => {
    const licence = readFileSync(join(import.meta.dirname, "LICENSE"), "utf8");
    expect(licence.startsWith("MIT License\n")).toBe(true);
    expect(licence).toContain("Permission is hereby granted, free of charge");
    expect(licence).toContain('THE SOFTWARE IS PROVIDED "AS IS"');
  });
});
