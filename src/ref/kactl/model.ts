/** The KACTL area of the reference (T63, ADR-T63-1). */

export type FreeLicense = "CC0" | "Unlicense" | "MIT" | "BSL-1.0" | "GFDL-1.2";
export type NoticeId = "BSL-1.0" | "GFDL-1.2" | "MIT-delaunay-triangulation";
export type LinkOnlyReason = "missing" | "unknown" | "unrecognised" | "unconfirmed";
export type PermissionLicense = "maintainer-permission";
export type EntryLicense = FreeLicense | PermissionLicense;
export type LicenseClass =
  | { readonly kind: "full"; readonly license: FreeLicense; readonly notice: NoticeId | null }
  | { readonly kind: "full"; readonly license: PermissionLicense; readonly notice: null }
  | { readonly kind: "link"; readonly reason: LinkOnlyReason };
/** A file of the clone, path relative to `content/` with "/" separators. */
export type SourceFile = { readonly path: string; readonly content: string };
type EntryBase = {
  readonly id: string; // entryId(name), unique within the topic
  readonly name: string; // entryName(file name)
  readonly path: string; // "graph/Dinic.h"
  readonly topic: string; // folder, "graph"
  readonly url: string; // fileUrl(commit, path)
};
export type KactlFull = EntryBase & {
  readonly kind: "full";
  readonly license: EntryLicense;
  readonly licenseField: string; // the License value, trimmed; "" without the field
  readonly notice: NoticeId | null;
  readonly author?: string;
  readonly date?: string;
  readonly source?: string;
  readonly description?: string; // latexToText(Description)
  readonly usage?: string; // raw, trimmed
  readonly time?: string; // latexToText(Time)
  readonly memory?: string; // latexToText(Memory)
  readonly status?: string;
  readonly includes: readonly string[];
  readonly code: string;
};
export type KactlLink = EntryBase & {
  readonly kind: "link";
  readonly reason: LinkOnlyReason;
  readonly blurb: string;
};
export type KactlEntry = KactlFull | KactlLink;
export type KactlSection = { readonly title: string; readonly entries: readonly KactlEntry[] };
export type KactlTopic = {
  readonly id: string;
  readonly title: string;
  readonly sections: readonly KactlSection[];
};
export type KactlData = { readonly commit: string; readonly topics: readonly KactlTopic[] };
export type KactlView =
  | { readonly kind: "home" }
  | { readonly kind: "topic"; readonly topic: string }
  | { readonly kind: "entry"; readonly topic: string; readonly id: string };
/** An entry with the titles it is listed under. */
export type KactlRow = {
  readonly entry: KactlEntry;
  readonly topicTitle: string;
  readonly sectionTitle: string;
};
