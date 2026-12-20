import { describe, expect, it } from "vitest";
import { offending, read, sourceFiles } from "./source-files";

// ADR-0001: every colour is a token in src/ui/theme.css, taken from
// docs/architecture/Theme.md.
const THEME = "src/ui/theme.css";
const COLOR_LITERAL = /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?\b|\b(?:rgba?|hsla?)\(/;

// Library entries ship C++ (hexadecimal constants, `#` directives), which this scan
// does not govern; the TypeScript around it stays under it (ADR-T144-1).
const isLibraryCpp = (p: string) => p.startsWith("src/lib/") && p.endsWith(".cpp");
const scanned = (p: string) => !isLibraryCpp(p) && /\.(tsx?|css)$/.test(p);

/** `--token: #value;` pairs declared in a CSS file. */
function cssTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const m of css.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens.set(m[1] ?? "", (m[2] ?? "").toLowerCase());
  }
  return tokens;
}

/** Rows of the "Tokens da interface" table of the Theme note. */
function documentedTokens(md: string): Map<string, string> {
  const section = md.split("## Tokens da interface")[1]?.split("\n## ")[0] ?? "";
  const tokens = new Map<string, string>();
  for (const m of section.matchAll(/^\| `(--[a-z-]+)` \|[^|]*\| `(#[0-9a-fA-F]{6})` \|$/gm)) {
    tokens.set(m[1] ?? "", (m[2] ?? "").toLowerCase());
  }
  return tokens;
}

describe("colors", () => {
  it("colour scan leaves library .cpp files out and keeps library TypeScript", () => {
    expect(scanned("src/lib/entries/math/modpow.cpp")).toBe(false);
    expect(scanned("src/lib/entries/math/modpow.example.cpp")).toBe(false);
    expect(scanned("src/lib/entries/math/modpow.ts")).toBe(true);
    expect(sourceFiles("src", scanned)).toContain("src/lib/rubric.ts");
  });

  it("no colour literal outside theme.css", () => {
    const files = sourceFiles("src", scanned).filter((p) => p !== THEME);
    expect(files.flatMap((p) => offending(p, COLOR_LITERAL))).toEqual([]);
  });

  it("theme.css declares exactly the tokens of the Theme note", () => {
    const documented = documentedTokens(read("docs/architecture/Theme.md"));
    expect(documented.size).toBeGreaterThan(0);
    expect(cssTokens(read(THEME))).toEqual(documented);
  });

  it("declares --site-leetcode as #d16961 in theme.css and Theme.md", () => {
    expect(cssTokens(read(THEME)).get("--site-leetcode")).toBe("#d16961");
    expect(documentedTokens(read("docs/architecture/Theme.md")).get("--site-leetcode")).toBe(
      "#d16961",
    );
  });
});
