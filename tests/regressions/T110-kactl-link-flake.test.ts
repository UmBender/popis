// @vitest-environment jsdom
// Bug: the link-only tests replaced the reference data with vi.mock, which misses a
// screen another test file already imported (shared module cache), so they saw the
// real data. The screen should show the data a test hands to it, and no test file
// should depend on replacing a module (ADR-T110-1; migrated to LibraryScreen in T153).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { LibraryEntry } from "../../src/lib/model";
import { LibraryScreen } from "../../src/ui/LibraryScreen";

const ENTRIES: readonly LibraryEntry[] = [
  {
    id: "custom-injected",
    group: "graphs",
    title: "Custom injected entry",
    archetype: "algorithm",
    origin: "popis",
    author: "Autora",
    date: "2026-01-02",
    code: "int injected() { return 1; }",
    when: "Injected test data.",
    complexity: { time: "O(1)", memory: "O(1)" },
    example: { title: "Exemplo", code: "int main() {}" },
    output: "",
    visuals: [],
    pitfalls: [],
  },
];

const testFiles = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.test\.tsx?$/.test(name))
    .map((name) => join(dir, name));

describe("regression T110 kactl-link-flake", () => {
  it("LibraryScreen given data shows it although the real data is loaded", async () => {
    history.replaceState(null, "", "/#lib/graphs");

    render(createElement(LibraryScreen, { load: () => Promise.resolve(ENTRIES) }));

    const row = (await screen.findByRole("link", { name: "Custom injected entry" })).closest("li");
    expect(row?.textContent).toContain("Injected test data.");
    history.replaceState(null, "", "/");
  });

  it("no test file replaces a module", () => {
    const replaces = /\bvi\s*\.\s*(mock|doMock)\s*\(/;

    const offenders = [...testFiles("src"), ...testFiles("tests")].filter((file) =>
      replaces.test(readFileSync(file, "utf8")),
    );

    expect(offenders).toEqual([]);
  });
});
