import type { LibraryGroup } from "./model";

/** Target in the own library: `<group>/<id>` (T153 AC-1). */
export type LibraryEntryTarget = `${LibraryGroup}/${string}`;

/** Equivalent own-library entry for retired `#kactl/<topic>/<id>` addresses (ADR-T153-1). */
export const KACTL_REDIRECTS: Readonly<Record<string, LibraryEntryTarget>> = {};

/**
 * Resolves a `#kactl...` hash (with or without `#`) to `#lib/<group>/<id>` or `#lib`,
 * or returns `null` when `hash` is not a KACTL address.
 */
export function redirectKactlHash(hash: string): string | null {
  void hash;
  throw new Error("todo");
}
