import { describe, expect, it } from "vitest";
import { offending, sourceFiles } from "./source-files";

// Randomness and time come only from src/core/rng.ts and src/core/clock.ts,
// so every test can pin them (AGENTS.md, "Determinismo").
const ALLOWED = new Set(["src/core/rng.ts", "src/core/clock.ts"]);
const IMPURE = /Math\.random|Date\.now|performance\.now|new Date\(/;

// Library entries ship C++ (`chrono`, hexadecimal constants), which these scans do
// not govern; the TypeScript around it stays under them (ADR-T144-1).
const isLibraryCpp = (p: string) => p.startsWith("src/lib/") && p.endsWith(".cpp");
const scanned = (p: string) => !isLibraryCpp(p) && /\.tsx?$/.test(p);

describe("purity", () => {
  it("purity scan leaves library .cpp files out and keeps library TypeScript", () => {
    expect(scanned("src/lib/entries/infra/template.cpp")).toBe(false);
    expect(scanned("src/lib/entries/infra/template.example.cpp")).toBe(false);
    expect(scanned("src/lib/entries/infra/template.ts")).toBe(true);
    expect(sourceFiles("src", scanned)).toContain("src/lib/rubric.ts");
  });

  it("no randomness or time source outside rng.ts and clock.ts", () => {
    const files = sourceFiles("src", scanned).filter((p) => !ALLOWED.has(p));
    expect(files.length).toBeGreaterThan(0);
    expect(files.flatMap((p) => offending(p, IMPURE))).toEqual([]);
  });

  it("the allowed files exist", () => {
    const files = sourceFiles("src/core", () => true);
    for (const path of ALLOWED) expect(files).toContain(path);
  });
});
