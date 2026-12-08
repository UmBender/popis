import { describe, expect, it } from "vitest";
import viteConfig from "../vite.config";
import { read } from "./source-files";

function testConfig(mode: string) {
  const resolved =
    typeof viteConfig === "function"
      ? viteConfig({ command: "serve", mode, isSsrBuild: false, isPreview: false })
      : viteConfig;
  return (resolved as { test?: { include?: string[]; exclude?: string[]; isolate?: boolean } })
    .test;
}

describe("fast test suite configuration (ADR-0003)", () => {
  it("default vitest config excludes storage stress test and disables worker isolation", () => {
    const config = testConfig("test");

    expect(config?.exclude).toContain("src/storage/size.test.ts");
    expect(config?.isolate).toBe(false);
  });

  it("stress mode runs only src/storage/size.test.ts and package.json exposes test:stress and check:full", () => {
    const stress = testConfig("stress");
    const scripts = (JSON.parse(read("package.json")) as { scripts: Record<string, string> })
      .scripts;

    expect(stress?.include).toEqual(["src/storage/size.test.ts"]);
    expect(stress?.exclude).not.toContain("src/storage/size.test.ts");
    expect(scripts["test:stress"]).toBe("vitest run --mode stress");
    expect(scripts["check:full"]).toBe(
      "npm run typecheck && npm run lint && npm run format:check && npm run coverage && npm run build",
    );
  });
});
