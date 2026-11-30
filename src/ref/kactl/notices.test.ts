import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { NOTICE_TEXTS } from "./notices";

// T63 AC-2: the licence texts were verified at the source (ADR-T63-1) and never change.

const sha256 = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

const FILES = {
  "BSL-1.0": [
    "src/ref/kactl/licenses/BSL-1.0.txt",
    "c9bff75738922193e67fa726fa225535870d2aa1059f91452c411736284ad566",
  ],
  "GFDL-1.2": [
    "src/ref/kactl/licenses/GFDL-1.2.txt",
    "2652c22ba086f92e55ae4a9f9c890ad4766ffd7814a73d318e22a597edf857a4",
  ],
  "MIT-delaunay-triangulation": [
    "src/ref/kactl/licenses/MIT-delaunay-triangulation.txt",
    "51ba766eecacea9a51b267df0962ed36eae45a8cb8ee1be996610f7cd70caea8",
  ],
} as const;

describe("notices", () => {
  it("licence files keep the hashes recorded in ADR-T63-1", () => {
    for (const [path, hash] of Object.values(FILES)) {
      expect(sha256(readFileSync(path, "utf8")), path).toBe(hash);
    }
  });

  it("notice texts are the licence files unchanged", () => {
    expect(Object.keys(NOTICE_TEXTS).sort()).toEqual(Object.keys(FILES).sort());
    for (const [id, [path]] of Object.entries(FILES)) {
      expect(NOTICE_TEXTS[id as keyof typeof FILES], id).toBe(readFileSync(path, "utf8"));
    }
  });

  it("notice texts name their licence and holder", () => {
    expect(NOTICE_TEXTS["BSL-1.0"].startsWith("Boost Software License - Version 1.0")).toBe(true);
    expect(NOTICE_TEXTS["GFDL-1.2"]).toContain("Version 1.2, November 2002");
    expect(NOTICE_TEXTS["GFDL-1.2"]).toContain("ADDENDUM: How to use this License");
    expect(
      NOTICE_TEXTS["MIT-delaunay-triangulation"].startsWith("Copyright (c) 2016 Philippe Legault"),
    ).toBe(true);
  });
});
