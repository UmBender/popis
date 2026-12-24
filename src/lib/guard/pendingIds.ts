// The entries waiting for the owner's similarity review (ADR-T163-1): one file
// per task in `pending/`, deleted at integration.

export type PendingFile = {
  readonly pending: readonly string[];
};

/** The ids of every pending file, in the order of the file paths. */
export function joinPending(files: Readonly<Record<string, PendingFile>>): readonly string[] {
  return Object.keys(files)
    .sort()
    .flatMap((path) => files[path]?.pending ?? []);
}

export const PENDING: readonly string[] = joinPending(
  import.meta.glob<PendingFile>("./pending/*.ts", { eager: true }),
);
