import type { FreeLicense, LicenseClass, LinkOnlyReason, NoticeId } from "./model";

/** Exact field value → licence (ADR-T63-1). */
export const LICENSE_FIELDS: Readonly<Record<string, FreeLicense>> = {
  CC0: "CC0",
  Unlicense: "Unlicense",
  MIT: "MIT",
  "Boost Software License": "BSL-1.0",
  "GNU Free Documentation License 1.2": "GFDL-1.2",
};

/** MIT files whose original notice was verified. */
export const MIT_NOTICES: Readonly<Record<string, NoticeId>> = {
  "geometry/FastDelaunay.h": "MIT-delaunay-triangulation",
};

/** The licence table of ADR-T63-1: anything not accepted here is link-only. */
export function classifyLicense(
  field: string | undefined,
  path: string,
  permitted: readonly string[] = [],
): LicenseClass {
  const result = classifyByTable(field, path);
  if (result.kind === "link" && permitted.includes(path)) {
    return { kind: "full", license: "maintainer-permission", notice: null };
  }
  return result;
}

function classifyByTable(field: string | undefined, path: string): LicenseClass {
  if (field === undefined) return { kind: "link", reason: "missing" };
  const value = field.trim();
  if (value === "Unknown") return { kind: "link", reason: "unknown" };
  const license = Object.hasOwn(LICENSE_FIELDS, value) ? LICENSE_FIELDS[value] : undefined;
  switch (license) {
    case undefined:
      return { kind: "link", reason: "unrecognised" };
    case "CC0":
    case "Unlicense":
      return { kind: "full", license, notice: null };
    case "BSL-1.0":
    case "GFDL-1.2":
      return { kind: "full", license, notice: license };
    case "MIT": {
      // MIT needs the original author's notice, which must have been verified for the file.
      const notice = Object.hasOwn(MIT_NOTICES, path) ? MIT_NOTICES[path] : undefined;
      return notice === undefined
        ? { kind: "link", reason: "unconfirmed" }
        : { kind: "full", license, notice };
    }
  }
}

/** The 23 link-only paths of a699a7a published with the maintainer's permission (ADR-T71-1). */
export const MAINTAINER_PERMITTED: readonly string[] = [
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
];

export function permissionNotice(licenseField: string): string {
  const field = licenseField === "" ? "ausente" : licenseField;
  return `publicado com permissão do mantenedor do KACTL; licença do arquivo: ${field}`;
}

export const THIRD_PARTY_NOTICE =
  "a fonte indicada pode ser de terceiros: a permissão do mantenedor do KACTL não muda os direitos de quem escreveu a fonte";

export const LICENSE_INFO: Readonly<
  Record<FreeLicense, { readonly label: string; readonly url: string }>
> = {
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
};

export const LINK_ONLY_REASON: Readonly<Record<LinkOnlyReason, string>> = {
  missing: "o arquivo não declara licença",
  unknown: "a licença do arquivo é desconhecida",
  unrecognised: "a licença declarada não foi reconhecida",
  unconfirmed: "o aviso que a licença exige não pôde ser conferido",
};
