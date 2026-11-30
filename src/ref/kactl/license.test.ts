import { describe, expect, it } from "vitest";
import {
  classifyLicense,
  LICENSE_FIELDS,
  LICENSE_INFO,
  LINK_ONLY_REASON,
  MIT_NOTICES,
} from "./license";
import type { LicenseClass } from "./model";

// T63 AC-1: the licence table of ADR-T63-1, for every field value.

const DELAUNAY = "geometry/FastDelaunay.h";
const OTHER = "graph/Dinic.h";

const CASES: readonly (readonly [
  field: string | undefined,
  path: string,
  expected: LicenseClass,
])[] = [
  ["CC0", OTHER, { kind: "full", license: "CC0", notice: null }],
  ["  CC0\t", OTHER, { kind: "full", license: "CC0", notice: null }],
  ["Unlicense", OTHER, { kind: "full", license: "Unlicense", notice: null }],
  ["MIT", DELAUNAY, { kind: "full", license: "MIT", notice: "MIT-delaunay-triangulation" }],
  [" MIT ", DELAUNAY, { kind: "full", license: "MIT", notice: "MIT-delaunay-triangulation" }],
  ["MIT", "numerical/Simplex.h", { kind: "link", reason: "unconfirmed" }],
  ["MIT", OTHER, { kind: "link", reason: "unconfirmed" }],
  ["Boost Software License", OTHER, { kind: "full", license: "BSL-1.0", notice: "BSL-1.0" }],
  [
    "GNU Free Documentation License 1.2",
    OTHER,
    { kind: "full", license: "GFDL-1.2", notice: "GFDL-1.2" },
  ],
  ["Unknown", OTHER, { kind: "link", reason: "unknown" }],
  [" Unknown ", OTHER, { kind: "link", reason: "unknown" }],
  [undefined, OTHER, { kind: "link", reason: "missing" }],
  [undefined, DELAUNAY, { kind: "link", reason: "missing" }],
  ["", OTHER, { kind: "link", reason: "unrecognised" }],
  ["   ", OTHER, { kind: "link", reason: "unrecognised" }],
  ["cc0", OTHER, { kind: "link", reason: "unrecognised" }],
  ["CC0 1.0", OTHER, { kind: "link", reason: "unrecognised" }],
  ["unlicense", OTHER, { kind: "link", reason: "unrecognised" }],
  ["MIT License", DELAUNAY, { kind: "link", reason: "unrecognised" }],
  ["mit", DELAUNAY, { kind: "link", reason: "unrecognised" }],
  ["Boost", OTHER, { kind: "link", reason: "unrecognised" }],
  ["BSL-1.0", OTHER, { kind: "link", reason: "unrecognised" }],
  ["GNU Free Documentation License 1.3", OTHER, { kind: "link", reason: "unrecognised" }],
  ["GFDL-1.2", OTHER, { kind: "link", reason: "unrecognised" }],
  ["unknown", OTHER, { kind: "link", reason: "unrecognised" }],
  ["GPL", OTHER, { kind: "link", reason: "unrecognised" }],
  ["CC0, MIT", OTHER, { kind: "link", reason: "unrecognised" }],
  ["constructor", OTHER, { kind: "link", reason: "unrecognised" }],
  ["toString", OTHER, { kind: "link", reason: "unrecognised" }],
  ["__proto__", OTHER, { kind: "link", reason: "unrecognised" }],
  ["hasOwnProperty", OTHER, { kind: "link", reason: "unrecognised" }],
];

describe("classifyLicense", () => {
  for (const [field, path, expected] of CASES) {
    it(`classifyLicense maps ${JSON.stringify(field)} at ${path} to ${expected.kind}`, () => {
      expect(classifyLicense(field, path)).toEqual(expected);
    });
  }

  it("classifyLicense ignores MIT notices inherited from Object.prototype", () => {
    expect(classifyLicense("MIT", "constructor")).toEqual({ kind: "link", reason: "unconfirmed" });
    expect(classifyLicense("MIT", "__proto__")).toEqual({ kind: "link", reason: "unconfirmed" });
  });
});

describe("licence tables", () => {
  it("licence fields accept exactly the five redistributable values", () => {
    expect(LICENSE_FIELDS).toEqual({
      CC0: "CC0",
      Unlicense: "Unlicense",
      MIT: "MIT",
      "Boost Software License": "BSL-1.0",
      "GNU Free Documentation License 1.2": "GFDL-1.2",
    });
  });

  it("MIT notices hold only the verified FastDelaunay notice", () => {
    expect(MIT_NOTICES).toEqual({ "geometry/FastDelaunay.h": "MIT-delaunay-triangulation" });
  });

  it("licence info gives a label and an https link for every licence", () => {
    expect(LICENSE_INFO).toEqual({
      CC0: { label: "CC0", url: "https://creativecommons.org/publicdomain/zero/1.0/" },
      Unlicense: { label: "Unlicense", url: "https://unlicense.org/" },
      MIT: { label: "MIT", url: "https://opensource.org/license/mit" },
      "BSL-1.0": {
        label: "Boost Software License 1.0",
        url: "https://www.boost.org/LICENSE_1_0.txt",
      },
      "GFDL-1.2": {
        label: "GNU Free Documentation License 1.2",
        url: "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html",
      },
    });
  });

  it("link-only reasons are written in Portuguese", () => {
    expect(LINK_ONLY_REASON).toEqual({
      missing: "o arquivo não declara licença",
      unknown: "a licença do arquivo é desconhecida",
      unrecognised: "a licença declarada não foi reconhecida",
      unconfirmed: "o aviso que a licença exige não pôde ser conferido",
    });
  });
});
