import type { Entry, EntryDraft, Lang } from "./model";

/**
 * Joins a draft with its language, section and the outputs recorded by the oracle
 * (ADR-T46-1, ADR-T62-1). A missing output becomes an empty string.
 */
export function joinEntry(
  draft: EntryDraft,
  lang: Lang,
  section: string,
  outputs: Readonly<Record<string, string>>,
  exampleOutputs: Readonly<Record<string, readonly string[]>>,
): Entry {
  const { examples, ...rest } = draft;
  const recorded = exampleOutputs[draft.id];
  return {
    ...rest,
    lang,
    section,
    output: outputs[draft.id] ?? "",
    examples: examples.map((ex, i) => ({ ...ex, output: recorded?.[i] ?? "" })),
  };
}
