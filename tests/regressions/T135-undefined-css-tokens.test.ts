// Bug: app.css used var(--text-xs) and var(--text-base), tokens that no file
// declares, so the declarations were invalid and the text kept the inherited
// size. Every var(--x) without a fallback must have a declaration of --x in
// src/, and those two rules must use the declared scale (sm and md).
import { describe, expect, it } from "vitest";
import { read, sourceFiles } from "../source-files";

const isSource = (p: string) => /\.(css|tsx?)$/.test(p) && !/\.test\.tsx?$/.test(p);
// var(--x) with no fallback; `var(--x, 1px)` is allowed to be undeclared.
const USE = /var\(\s*(--[A-Za-z0-9_-]+)\s*\)/g;
// `--x: value` in CSS or in an inline style object, or setProperty("--x", …).
const DECLARATION = /(--[A-Za-z0-9_-]+)["']?\s*[:,]/g;

function undeclaredTokens(files: string[]): string[] {
  const declared = new Set<string>();
  for (const file of files) {
    for (const m of read(file).matchAll(DECLARATION)) declared.add(m[1] ?? "");
  }
  const missing: string[] = [];
  for (const file of files) {
    for (const m of read(file).matchAll(USE)) {
      const token = m[1] ?? "";
      if (!declared.has(token)) missing.push(`${file}: ${token}`);
    }
  }
  return [...new Set(missing)].sort();
}

/** Body of the first rule in `css` whose selector is exactly `selector`. */
function ruleBody(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, "m").exec(css)?.[1] ?? "";
}

describe("regression T135 undefined css tokens", () => {
  it("every css variable used in src is declared", () => {
    const files = sourceFiles("src", isSource);
    expect(files.length).toBeGreaterThan(0);
    expect(undeclaredTokens(files)).toEqual([]);
  });

  it("shell file code and vim lesson heading use declared font sizes", () => {
    const css = read("src/ui/app.css");
    expect(ruleBody(css, ".shell-drill-file code")).toMatch(/font-size:\s*var\(--text-sm\)/);
    expect(ruleBody(css, ".vim-lesson-modal h3")).toMatch(/font-size:\s*var\(--text-md\)/);
  });
});
