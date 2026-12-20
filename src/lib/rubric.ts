// The completeness rubric of the reference-notes heuristic, per archetype
// (ADR-T142-1, ADR-T144-1).
import type { VisualBlock } from "../ref/visual";
import type { Archetype, LibraryEntry } from "./model";

type Visual = {
  /** Block kinds or diagram types, any of which is enough. */
  readonly anyOf: readonly string[];
  readonly label: string;
};

/** `infra` has no entry here: only `when`, `code` and complexity are asked of it. */
const VISUALS: Record<Exclude<Archetype, "infra">, Visual> = {
  structure: { anyOf: ["memory", "tree"], label: "memory ou tree" },
  // The `graph` diagram arrives with T147.
  algorithm: { anyOf: ["steps", "graph"], label: "steps ou graph" },
  language: { anyOf: ["annotated"], label: "annotated" },
  math: { anyOf: ["bitmask", "steps"], label: "bitmask ou steps" },
};

const IO_LINES = ["Entrada:", "Saída:", "Bordas:", "Efeitos:"] as const;

const blank = (text: string | undefined): boolean => !text?.trim();

const shape = (block: VisualBlock): string =>
  block.kind === "diagram" ? block.diagram.type : block.kind;

function missingIoLines(io: string): readonly string[] {
  const lines = io.split("\n");
  return IO_LINES.filter((label) =>
    lines.every((line) => !line.startsWith(label) || blank(line.slice(label.length))),
  ).map((label) => `io sem a linha ${label}`);
}

function badPitfalls(pitfalls: readonly string[]): readonly string[] {
  if (pitfalls.length === 0) return ["falta armadilha"];
  return pitfalls
    .filter((pitfall) => {
      const parts = pitfall.split(" → ");
      return parts.length !== 3 || parts.some(blank);
    })
    .map((p) => `armadilha fora do formato sintoma → causa → como evitar: ${p}`);
}

/** What `entry` still lacks for its archetype, one message each; empty when complete. */
export function rubric(entry: LibraryEntry): readonly string[] {
  const missing: string[] = [];
  if (blank(entry.when)) missing.push("falta when");
  if (blank(entry.code)) missing.push("falta code");

  if (entry.archetype !== "infra") {
    if (blank(entry.whenNot)) missing.push("falta whenNot");
    missing.push(...missingIoLines(entry.io ?? ""), ...badPitfalls(entry.pitfalls));
    const { anyOf, label } = VISUALS[entry.archetype];
    if (!entry.visuals.some((block) => anyOf.includes(shape(block)))) {
      missing.push(`falta o visual do arquétipo: ${label}`);
    }
  }

  if (blank(entry.complexity.time)) missing.push("complexidade sem tempo");
  if (blank(entry.complexity.memory)) missing.push("complexidade sem memória");
  return missing;
}
