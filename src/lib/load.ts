// The only way the app reaches the library: a dynamic import, so the entries stay
// out of the initial chunk (ADR-T146-1).
import type { LibraryEntry } from "./model";

/** Every entry of the library, fetched on the first call. */
export async function loadLibrary(): Promise<readonly LibraryEntry[]> {
  return (await import("./entries")).libraryEntries;
}
