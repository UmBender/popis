import type { VisualBlock } from "./visual";

export type * from "./visual";

/** A language of the reference (ADR-T46-1, ADR-T47-1). */
export type Lang = "cpp" | "py";

/** One row of a complexity table: the operation and its cost. */
export type ComplexityRow = readonly [operation: string, cost: string];

/** Line or fragment annotation attached to a complete example. */
export type ExampleAnnotation = {
  readonly code: string;
  readonly note: string;
};

/** Editorial comparison table shown on a topic page. */
export type ComparisonTable = {
  readonly caption?: string;
  readonly head: readonly string[];
  readonly rows: readonly (readonly string[])[];
};

/** Optional editorial metadata for a reference section/topic. */
export type SectionMeta = {
  readonly summary?: string;
  readonly intro?: string;
  readonly comparison?: ComparisonTable;
};

export type Section = SectionMeta & {
  readonly id: string;
  readonly lang: Lang;
  readonly title: string;
};

/** One entry of the reference: what to type, what it costs, what it prints, what bites. */
export type Entry = {
  /** Unique within the language; the hash is `#<lang>/<id>`. */
  readonly id: string;
  readonly lang: Lang;
  readonly section: string;
  readonly title: string;
  /** Shown in a monospaced font. */
  readonly signature: string;
  /** A cost, or a table of costs per operation (containers). */
  readonly complexity?: string | readonly ComplexityRow[];
  /** At most 6 lines; wrapped by the oracle (ADR-T46-1). */
  readonly example: string;
  /** Standard input of the example. */
  readonly input?: string;
  /** Recorded by the oracle, never typed by hand. */
  readonly output: string;
  /** One sentence each. */
  readonly pitfalls: readonly string[];
  readonly tags: readonly string[];
  /** Minimum language version, e.g. "C++17". */
  readonly since?: string;
  /** Does not exist at the ICPC World Finals judge. */
  readonly judge?: true;
  /** Equivalent entry in another language, e.g. "cpp/priority_queue" (ADR-T47-1). */
  readonly pair?: string;
  readonly link?: string;
  /** When to reach for it (ADR-T62-1). */
  readonly when: string;
  /** When not to reach for it, and what to use instead (ADR-T142-1). */
  readonly whenNot?: string;
  /** Input and output contract: lines `Entrada:`, `Saída:`, `Bordas:`, `Efeitos:` (ADR-T142-1). */
  readonly io?: string;
  /** Complete examples with the output recorded by the oracle (ADR-T62-1). */
  readonly examples: readonly Example[];
  /** How it works and why the output is what it is (ADR-T62-1). */
  readonly explain: string;
  /** Optional declarative visual explanations (T102). */
  readonly visuals?: readonly VisualBlock[];
};

/** A complete example of an entry, as written in a section file (ADR-T62-1). */
export type ExampleDraft = {
  readonly title: string;
  /** A whole program: C++ with its own #include and int main(; at most 30 lines. */
  readonly code: string;
  readonly input?: string;
  readonly explain?: string;
  readonly annotations?: readonly ExampleAnnotation[];
};

/** A complete example with the output recorded by the oracle. */
export type Example = ExampleDraft & { readonly output: string };

/** The longest a complete example may be. */
export const EXAMPLE_MAX_LINES = 30;

/** An entry as written in a section file: the section, language and outputs are joined later. */
export type EntryDraft = Omit<Entry, "lang" | "section" | "output" | "examples"> & {
  readonly examples: readonly ExampleDraft[];
};

/** The badge of an entry with `judge`. */
export const JUDGE_BADGE = "não existe na WF";
