import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { read, ROOT, sourceFiles } from "./source-files";

// T80 AC-1 (ADR-T80-1): Inter for the interface and Hack for code, both
// shipped with the app from public/fonts/, never from another origin, and
// no ligatures in code.

const FONTS_DIR = "public/fonts";
const FONTS_CSS = "src/ui/fonts.css";
const STYLES = ["Regular", "Bold", "Italic", "BoldItalic"] as const;
const FONT_FILES = ["Inter", "Hack"].flatMap((family) => STYLES.map((s) => `${family}-${s}.ttf`));
const LICENCES = ["rsms-inter-fonts-LICENSE.txt", "source-foundry-hack-fonts-LICENSE.md"];

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Bodies of the `@font-face { … }` blocks of a stylesheet. */
function fontFaces(css: string): string[] {
  return [...stripComments(css).matchAll(/@font-face\s*\{([^{}]*)\}/g)].map((m) => m[1] ?? "");
}

/** Value of `prop` in a declaration block, trimmed, or undefined. */
function declaration(body: string, prop: string): string | undefined {
  const m = new RegExp(`(?:^|[;{\\s])${prop}\\s*:\\s*([^;]+)`).exec(body);
  return m?.[1]?.trim();
}

/** Innermost `selector { body }` rule blocks, without the @font-face ones. */
function ruleBlocks(css: string): { selector: string; body: string }[] {
  const text = stripComments(css).replace(/@font-face\s*\{[^{}]*\}/g, "");
  return [...text.matchAll(/([^{}]*)\{([^{}]*)\}/g)].map((m) => ({
    selector: (m[1] ?? "").trim(),
    body: m[2] ?? "",
  }));
}

/** A file's text, or "" when it does not exist yet (fails by assertion). */
function readIfAny(path: string): string {
  return existsSync(join(ROOT, path)) ? read(path) : "";
}

function uiStylesheets(): string[] {
  return sourceFiles("src/ui", (path) => path.endsWith(".css"));
}

describe("bundled fonts", () => {
  it("public fonts hold the eight font files and both licences", () => {
    for (const file of [...FONT_FILES, ...LICENCES]) {
      expect(existsSync(join(ROOT, FONTS_DIR, file)), file).toBe(true);
    }
  });

  it("fonts.css declares four faces of Inter and four of Hack", () => {
    const faces = fontFaces(readIfAny(FONTS_CSS)).map((body) => ({
      family: declaration(body, "font-family")?.replace(/["']/g, ""),
      weight: declaration(body, "font-weight"),
      style: declaration(body, "font-style"),
      src: declaration(body, "src"),
      display: declaration(body, "font-display"),
    }));
    const pairs = faces.map((f) => `${f.family ?? ""} ${f.weight ?? ""} ${f.style ?? ""}`).sort();
    const expected = ["Inter", "Hack"]
      .flatMap((family) =>
        ["400", "700"].flatMap((w) => ["normal", "italic"].map((s) => `${family} ${w} ${s}`)),
      )
      .sort();
    expect(pairs).toEqual(expected);
    for (const face of faces) {
      const where = `${face.family ?? ""} ${face.weight ?? ""} ${face.style ?? ""}`;
      expect(face.display, where).toBe("swap");
      const src = /^url\("\/fonts\/([A-Za-z-]+\.ttf)"\) format\("truetype"\)$/.exec(face.src ?? "");
      expect(src, `${where} src`).not.toBeNull();
      const file = src?.[1] ?? "";
      expect(FONT_FILES, where).toContain(file);
      expect(existsSync(join(ROOT, FONTS_DIR, file)), file).toBe(true);
    }
  });

  it("fonts.css defines the interface and code font tokens", () => {
    const css = readIfAny(FONTS_CSS);
    expect(css).toContain('--font-ui: "Inter", system-ui, sans-serif;');
    expect(css).toContain('--font-mono: "Hack", ui-monospace, monospace;');
  });

  it("every font-family outside @font-face uses a font token", () => {
    const offenders: string[] = [];
    for (const path of uiStylesheets()) {
      for (const { selector, body } of ruleBlocks(read(path))) {
        for (const m of body.matchAll(/font-family\s*:\s*([^;]+)/g)) {
          const value = (m[1] ?? "").trim();
          if (value !== "var(--font-ui)" && value !== "var(--font-mono)") {
            offenders.push(`${path} ${selector}: ${value}`);
          }
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("every monospace rule turns ligatures off", () => {
    const offenders: string[] = [];
    for (const path of uiStylesheets()) {
      for (const { selector, body } of ruleBlocks(read(path))) {
        if (declaration(body, "font-family") !== "var(--font-mono)") continue;
        if (declaration(body, "font-variant-ligatures") !== "none") {
          offenders.push(`${path} ${selector}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it("no stylesheet or page loads from another origin", () => {
    const remote = /^(https?:|\/\/)/i;
    const offenders: string[] = [];
    for (const path of uiStylesheets()) {
      for (const m of stripComments(read(path)).matchAll(/url\(\s*["']?([^"')]+)/g)) {
        if (remote.test((m[1] ?? "").trim())) offenders.push(`${path}: ${m[1] ?? ""}`);
      }
    }
    for (const m of read("index.html").matchAll(/\b(?:href|src)\s*=\s*["']([^"']*)["']/g)) {
      if (remote.test((m[1] ?? "").trim())) offenders.push(`index.html: ${m[1] ?? ""}`);
    }
    expect(offenders).toEqual([]);
  });

  it("app.css imports fonts.css", () => {
    expect(read("src/ui/app.css")).toContain('@import "./fonts.css";');
  });
});
