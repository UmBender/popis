// The addresses of the own library: "#lib", "#lib/<group>", "#lib/<group>/<id>"
// (ADR-T151-1). No entry data here, so the app shell can read a hash without
// loading the library.
import type { LibraryGroup } from "../../lib/model";

export type LibraryView =
  | { readonly kind: "home" }
  | { readonly kind: "topic"; readonly group: LibraryGroup }
  | { readonly kind: "entry"; readonly group: LibraryGroup; readonly id: string };

export const LIBRARY_TOPICS: Readonly<Record<LibraryGroup, string>> = {
  infra: "Infra",
  structures: "Estruturas",
  graphs: "Grafos",
  math: "Matemática",
  strings: "Strings",
  geometry: "Geometria",
  techniques: "Técnicas",
};

/** The view a hash opens, `null` when it is not a library address. */
export function parseLibraryHash(_hash: string): LibraryView | null {
  throw new Error("todo");
}

export function libraryHref(_view: LibraryView): string {
  throw new Error("todo");
}
