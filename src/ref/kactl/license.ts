import type { FreeLicense, LicenseClass, LinkOnlyReason, NoticeId } from "./model";

/** Exact field value → licence (ADR-T63-1). */
export const LICENSE_FIELDS: Readonly<Record<string, FreeLicense>> = {};

/** MIT files whose original notice was verified. */
export const MIT_NOTICES: Readonly<Record<string, NoticeId>> = {};

export function classifyLicense(field: string | undefined, path: string): LicenseClass {
  throw new Error(`todo ${String(field)} ${path}`);
}

export const LICENSE_INFO: Readonly<
  Record<FreeLicense, { readonly label: string; readonly url: string }>
> = {
  CC0: { label: "", url: "" },
  Unlicense: { label: "", url: "" },
  MIT: { label: "", url: "" },
  "BSL-1.0": { label: "", url: "" },
  "GFDL-1.2": { label: "", url: "" },
};

export const LINK_ONLY_REASON: Readonly<Record<LinkOnlyReason, string>> = {
  missing: "",
  unknown: "",
  unrecognised: "",
  unconfirmed: "",
};
