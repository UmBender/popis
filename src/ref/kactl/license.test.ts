import { describe, expect, it } from "vitest";
import {
  classifyLicense,
  LICENSE_FIELDS,
  LICENSE_INFO,
  LINK_ONLY_REASON,
  MAINTAINER_PERMITTED,
  MIT_NOTICES,
  permissionNotice,
  THIRD_PARTY_NOTICE,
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

// T71 AC-1: the maintainer's permission (ADR-T71-1) for the listed paths only.

const PERMISSION: LicenseClass = { kind: "full", license: "maintainer-permission", notice: null };
const MIN_CUT = "graph/MinCut.h";

const PERMISSION_CASES: readonly (readonly [
  field: string | undefined,
  path: string,
  expected: LicenseClass,
])[] = [
  [undefined, MIN_CUT, PERMISSION],
  ["", MIN_CUT, PERMISSION],
  ["GPL", MIN_CUT, PERMISSION],
  ["Unknown", "strings/SuffixArray.h", PERMISSION],
  [" Unknown ", "geometry/PolygonUnion.h", PERMISSION],
  ["MIT", "numerical/Simplex.h", PERMISSION],
  [undefined, "contest/hash.sh", PERMISSION],
  ["CC0", MIN_CUT, { kind: "full", license: "CC0", notice: null }],
  ["Boost Software License", MIN_CUT, { kind: "full", license: "BSL-1.0", notice: "BSL-1.0" }],
  ["MIT", DELAUNAY, { kind: "full", license: "MIT", notice: "MIT-delaunay-triangulation" }],
  [undefined, OTHER, { kind: "link", reason: "missing" }],
  ["Unknown", OTHER, { kind: "link", reason: "unknown" }],
  ["MIT", OTHER, { kind: "link", reason: "unconfirmed" }],
  ["GPL", OTHER, { kind: "link", reason: "unrecognised" }],
  [undefined, "graph/NewFile.h", { kind: "link", reason: "missing" }],
  [undefined, "content/graph/MinCut.h", { kind: "link", reason: "missing" }],
  [undefined, "graph/mincut.h", { kind: "link", reason: "missing" }],
  [undefined, "graph/MinCut", { kind: "link", reason: "missing" }],
  [undefined, "constructor", { kind: "link", reason: "missing" }],
];

describe("classifyLicense with the maintainer permission", () => {
  for (const [field, path, expected] of PERMISSION_CASES) {
    it(`classifyLicense with permission maps ${JSON.stringify(field)} at ${path} to ${expected.kind}`, () => {
      expect(classifyLicense(field, path, MAINTAINER_PERMITTED)).toEqual(expected);
    });
  }

  it("classifyLicense without a permitted list keeps permitted paths link-only", () => {
    expect(classifyLicense(undefined, MIN_CUT)).toEqual({ kind: "link", reason: "missing" });
    expect(classifyLicense(undefined, MIN_CUT, [])).toEqual({ kind: "link", reason: "missing" });
    expect(classifyLicense("MIT", "numerical/Simplex.h", [])).toEqual({
      kind: "link",
      reason: "unconfirmed",
    });
  });

  it("classifyLicense honours the permitted list it is given", () => {
    expect(classifyLicense(undefined, "x/Y.h", ["x/Y.h"])).toEqual(PERMISSION);
    expect(classifyLicense("Unknown", "x/Y.h", ["x/Y.h"])).toEqual(PERMISSION);
    expect(classifyLicense(undefined, MIN_CUT, ["x/Y.h"])).toEqual({
      kind: "link",
      reason: "missing",
    });
  });
});

describe("licence tables", () => {
  it("maintainer permission lists exactly the 23 files of the pinned commit", () => {
    expect(MAINTAINER_PERMITTED).toEqual([
      "combinatorial/multinomial.h",
      "contest/hash.sh",
      "contest/template.cpp",
      "data-structures/Treap.h",
      "geometry/3dHull.h",
      "geometry/DelaunayTriangulation.h",
      "geometry/PolygonUnion.h",
      "geometry/PolyhedronVolume.h",
      "geometry/kdTree.h",
      "graph/LinkCutTree.h",
      "graph/MaximumIndependentSet.h",
      "graph/MinCostMaxFlow.h",
      "graph/MinCut.h",
      "graph/TopoSort.h",
      "number-theory/euclid.h",
      "numerical/IntDeterminant.h",
      "numerical/MatrixInverse-mod.h",
      "numerical/MatrixInverse.h",
      "numerical/Polynomial.h",
      "numerical/Simplex.h",
      "strings/Manacher.h",
      "strings/SuffixArray.h",
      "strings/SuffixTree.h",
    ]);
  });

  it("permission notice shows the file licence field or ausente", () => {
    expect(permissionNotice("")).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: ausente",
    );
    expect(permissionNotice("Unknown")).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: Unknown",
    );
    expect(permissionNotice("MIT")).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: MIT",
    );
  });

  it("third-party notice is written in Portuguese", () => {
    expect(THIRD_PARTY_NOTICE).toBe(
      "a fonte indicada pode ser de terceiros: a permissão do mantenedor do KACTL não muda os direitos de quem escreveu a fonte",
    );
  });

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
