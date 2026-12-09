import type { GroupTab } from "../common/GroupTabs";

/** Ids of the five Maratona pages: the same ids the menu tree uses (ADR-T96-1). */
export type MaratonaTabId = "compile-read" | "wa-hunt" | "stl" | "icpc" | "guide";

/** The tabs shared by the five Maratona pages, under the `Maratona` heading. */
export const MARATONA_TABS: readonly GroupTab<MaratonaTabId>[] = [
  { id: "compile-read", label: "Ler o erro" },
  { id: "wa-hunt", label: "Caça ao WA" },
  { id: "stl", label: "STL" },
  { id: "icpc", label: "Placar" },
  { id: "guide", label: "Guia" },
];
