// The entries waiting for the owner's similarity review (ADR-T163-1): one file
// per task in `pending/`, deleted at integration.

export type PendingFile = {
  readonly pending: readonly string[];
};

/** The ids of every pending file, in the order of the file paths. */
export function joinPending(files: Readonly<Record<string, PendingFile>>): readonly string[] {
  throw new Error(`todo: ${Object.keys(files).length}`);
}

export const PENDING: readonly string[] = [];
