// The addresses of the own library: "#lib", "#lib/<group>", "#lib/<group>/<id>"
// (ADR-T151-1). No entry data here, so the app shell can read a hash without
// loading the library.
import { GROUPS, type LibraryGroup } from "../../lib/model";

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
export function parseLibraryHash(hash: string): LibraryView | null {
  if (hash !== "#lib" && !hash.startsWith("#lib/")) return null;
  const [, name, id] = hash.split("/");
  const group = GROUPS.find((g) => g === name);
  if (group === undefined) return { kind: "home" };
  if (id === undefined || id === "") return { kind: "topic", group };
  return { kind: "entry", group, id };
}

export function libraryHref(view: LibraryView): string {
  if (view.kind === "home") return "#lib";
  if (view.kind === "topic") return `#lib/${view.group}`;
  return `#lib/${view.group}/${view.id}`;
}
