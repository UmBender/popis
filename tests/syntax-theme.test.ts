import { describe, expect, it } from "vitest";
import { read } from "./source-files";

// T70 AC-6 (ADR-T70-2): the --syn-* tokens come from the source palette and
// reach WCAG AA on --surface. T80 AC-3 (ADR-T80-2): the owner's direction B
// values; only the error and warning colours stay reserved.

const THEME = "src/ui/theme.css";

const SYNTAX: Readonly<Record<string, string>> = {
  "--syn-keyword": "#aa88ac",
  "--syn-type": "#82b0ab",
  "--syn-function": "#7fa8bc",
  "--syn-string": "#8aa86e",
  "--syn-number": "#c28f6f",
  "--syn-comment": "#a6a69c",
  "--syn-preprocessor": "#aa88ac",
};

/** `--token: #value;` pairs declared in a CSS file. */
function cssTokens(css: string): Map<string, string> {
  const tokens = new Map<string, string>();
  for (const m of css.matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) {
    tokens.set(m[1] ?? "", (m[2] ?? "").toLowerCase());
  }
  return tokens;
}

/** WCAG 2 relative luminance of a `#rrggbb` colour. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((hi ?? 0) + 0.05) / ((lo ?? 0) + 0.05);
}

describe("syntax theme", () => {
  it("theme declares the seven syntax tokens with the palette values", () => {
    const theme = cssTokens(read(THEME));
    const declared = [...theme.keys()].filter((name) => name.startsWith("--syn-")).sort();
    expect(declared).toEqual(Object.keys(SYNTAX).sort());
    for (const [name, value] of Object.entries(SYNTAX)) expect(theme.get(name), name).toBe(value);
  });

  it("every syntax token reaches 4.5:1 contrast on the surface", () => {
    const theme = cssTokens(read(THEME));
    const surface = theme.get("--surface") ?? "";
    expect(surface).toMatch(/^#[0-9a-f]{6}$/);
    for (const name of Object.keys(SYNTAX)) {
      const value = theme.get(name);
      expect(value, name).toBeDefined();
      expect(contrast(value ?? surface, surface), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("no syntax token reuses an error or warning colour", () => {
    const theme = cssTokens(read(THEME));
    const reserved = ["--wrong", "--warning"].map((n) => theme.get(n));
    expect(reserved.every((v) => v !== undefined)).toBe(true);
    for (const name of Object.keys(SYNTAX)) {
      const value = theme.get(name);
      expect(value, name).toBeDefined();
      expect(reserved, name).not.toContain(value);
    }
  });
});
