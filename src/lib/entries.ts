// The registry of the own library: one `index.ts` and one `outputs.ts` per group
// folder, so a group never edits another group's file (ADR-T144-1).
import { GROUPS, type LibraryDraft, type LibraryEntry, type LibraryGroup } from "./model";

/** What `entries/<group>/index.ts` exports. */
export type GroupIndex = { readonly entries: readonly LibraryDraft[] };

/** What the oracle recorded about an entry besides its output (ADR-T146-1). */
export type OracleCheck = {
  /** SHA-256, hex, of the template, example, input, stress test and `test.h`. */
  readonly source: string;
  /** A failed stress test is never recorded. */
  readonly stress: "passed";
};

/**
 * What `entries/<group>/outputs.ts` exports, by entry id: the output of each
 * example and, when written by the oracle, its checks.
 */
export type GroupOutputs = {
  readonly outputs: Readonly<Record<string, string>>;
  readonly checks?: Readonly<Record<string, OracleCheck>>;
};

/** The group folder of a registry path, "./entries/<group>/<file>.ts". */
function groupOf(path: string): LibraryGroup {
  const folder = path.split("/")[2];
  const group = GROUPS.find((g) => g === folder);
  if (!group) throw new Error(`${folder}: grupo desconhecido`);
  return group;
}

/**
 * Joins the group modules, keyed by path ("./entries/<group>/index.ts"), in the
 * order of `GROUPS`. Throws on an unknown group, an entry in another group's
 * folder, a repeated id, a missing output or an output with no entry.
 */
export function joinEntries(
  indexes: Readonly<Record<string, GroupIndex>>,
  outputs: Readonly<Record<string, GroupOutputs>>,
): readonly LibraryEntry[] {
  const drafts = new Map<LibraryGroup, readonly LibraryDraft[]>();
  for (const [path, index] of Object.entries(indexes)) drafts.set(groupOf(path), index.entries);
  const recorded = new Map<LibraryGroup, Map<string, string>>();
  for (const [path, module] of Object.entries(outputs)) {
    recorded.set(groupOf(path), new Map(Object.entries(module.outputs)));
  }

  const ids = new Set<string>();
  return GROUPS.flatMap((group) => {
    const unused = recorded.get(group) ?? new Map<string, string>();
    const joined = (drafts.get(group) ?? []).map((draft) => {
      const name = `${group}/${draft.id}`;
      if (draft.group !== group) throw new Error(`${name}: grupo ${draft.group}`);
      if (ids.has(draft.id)) throw new Error(`${name}: id repetido`);
      ids.add(draft.id);
      const output = unused.get(draft.id);
      if (output === undefined) throw new Error(`${name}: sem saída gravada`);
      unused.delete(draft.id);
      return { ...draft, output };
    });
    const [orphan] = unused.keys();
    if (orphan !== undefined) throw new Error(`${group}/${orphan}: saída sem verbete`);
    return joined;
  });
}

export const libraryEntries: readonly LibraryEntry[] = joinEntries(
  import.meta.glob<GroupIndex>("./entries/*/index.ts", { eager: true }),
  import.meta.glob<GroupOutputs>("./entries/*/outputs.ts", { eager: true }),
);
