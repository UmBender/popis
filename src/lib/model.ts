// The own library (ADR-T144-1): what one entry carries.
import type { VisualBlock } from "../ref/visual";

/** The groups of the library, in page order. */
export const GROUPS = [
  "infra",
  "structures",
  "graphs",
  "math",
  "strings",
  "geometry",
  "techniques",
] as const;

export type LibraryGroup = (typeof GROUPS)[number];

/** What decides the rubric of an entry; `infra` is outside most of it. */
export const ARCHETYPES = ["structure", "algorithm", "language", "math", "infra"] as const;

export type Archetype = (typeof ARCHETYPES)[number];

export type LibraryComplexity = {
  readonly time: string;
  readonly memory: string;
};

/** A whole program that uses the template. */
export type LibraryExample = {
  readonly title: string;
  readonly code: string;
  /** Standard input of the example. */
  readonly input?: string;
};

export type LibraryEntry = {
  /** Unique within the library; also the file name. */
  readonly id: string;
  readonly group: LibraryGroup;
  readonly title: string;
  readonly archetype: Archetype;
  /** `popis`, or the path in the Neovim library, e.g. "graph/dinic.cpp". */
  readonly origin: string;
  readonly author: string;
  /** `YYYY-MM-DD`. */
  readonly date: string;
  /** The template, C++. */
  readonly code: string;
  /** When to reach for it. */
  readonly when: string;
  /** When not to reach for it, and what to use instead. Required outside `infra`. */
  readonly whenNot?: string;
  /** Lines `Entrada:`, `Saída:`, `Bordas:`, `Efeitos:`. Required outside `infra`. */
  readonly io?: string;
  readonly complexity: LibraryComplexity;
  readonly example: LibraryExample;
  /** Output of the example, recorded by the oracle, never typed by hand. */
  readonly output: string;
  readonly visuals: readonly VisualBlock[];
  /** Each one `symptom → cause → how to avoid`. */
  readonly pitfalls: readonly string[];
  /** A judge problem that exercises the template. */
  readonly verify?: string;
  /** The stress test in `src/lib/stress/` that covers the template. */
  readonly stress?: string;
};

/** An entry as written in its group folder: the output is joined later. */
export type LibraryDraft = Omit<LibraryEntry, "output">;
