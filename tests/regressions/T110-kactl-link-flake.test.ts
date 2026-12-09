// @vitest-environment jsdom
// Bug: the link-only tests replaced the KACTL data with vi.mock, which misses a
// KactlScreen another test file already imported (shared module cache), so they
// saw the real data. The screen should show the data a test hands to it, and no
// test file should depend on replacing a module (ADR-T110-1).
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { KactlData } from "../../src/ref/kactl/model";
import { KactlScreen } from "../../src/ui/KactlScreen";

const DATA: KactlData = {
  commit: "abc",
  topics: [
    {
      id: "graph",
      title: "Grafos",
      sections: [
        {
          title: "Network flow",
          entries: [
            {
              kind: "link",
              id: "mincut",
              name: "MinCut",
              path: "graph/MinCut.h",
              topic: "graph",
              url: "https://example.invalid/MinCut.h",
              reason: "missing",
              blurb: "Corte mínimo depois do fluxo.",
            },
          ],
        },
      ],
    },
  ],
};

const testFiles = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((name) => /\.test\.tsx?$/.test(name))
    .map((name) => join(dir, name));

describe("regression T110 kactl-link-flake", () => {
  it("KactlScreen given data shows it although the real data is loaded", () => {
    history.replaceState(null, "", "/#kactl/graph");

    render(createElement(KactlScreen, { data: DATA }));

    const row = screen.getByRole("link", { name: "MinCut" }).closest("li");
    expect(row?.textContent).toContain("só link");
    expect(row?.textContent).toContain("Corte mínimo depois do fluxo.");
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
