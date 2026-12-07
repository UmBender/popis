import { entriesOf, isLang, sectionsOf } from "./langs";
import type { Lang } from "./model";

export type RefTarget = { readonly lang: Lang; readonly id: string };

/** Three-level view of the C++ or Python reference (T101 AC-3). */
export type RefView =
  | { readonly kind: "cover"; readonly lang: Lang }
  | { readonly kind: "topic"; readonly lang: Lang; readonly topic: string }
  | { readonly kind: "entry"; readonly lang: Lang; readonly id: string };

const HASH = /^#?([a-z]+)\/([a-z0-9_]+)$/;
const VIEW_HASH = /^#?([a-z]+)(?:\/([a-z0-9_]+))?$/;

/** Reads "#cpp/lower_bound" (or without "#"); null for any other hash. */
export function parseRefHash(hash: string): RefTarget | null {
  if (!HASH.test(hash)) return null;
  const [lang, id] = hash.replace(/^#/, "").split("/") as [string, string];
  return isLang(lang) ? { lang, id } : null;
}

/** The hash that opens an entry, from "cpp/lower_bound"; throws on an unknown entry. */
export function refLink(ref: string): string {
  const target = parseRefHash(ref);
  if (target === null || !entriesOf(target.lang).some((e) => e.id === target.id)) {
    throw new Error(`unknown reference entry ${ref}`);
  }
  return `#${target.lang}/${target.id}`;
}

/** Resolves `#<lang>`, `#<lang>/<topic>` or `#<lang>/<id>` (unknown target falls back to cover; others return null). */
export function parseRefView(hash: string): RefView | null {
  const match = VIEW_HASH.exec(hash);
  if (match === null) return null;
  const [, lang, target] = match;
  if (lang === undefined || !isLang(lang)) return null;
  if (target === undefined) return { kind: "cover", lang };
  if (sectionsOf(lang).some((s) => s.id === target)) {
    return { kind: "topic", lang, topic: target };
  }
  if (entriesOf(lang).some((e) => e.id === target)) {
    return { kind: "entry", lang, id: target };
  }
  return { kind: "cover", lang };
}

/** Builds the URL hash for a reference view. */
export function refHref(view: RefView): string {
  switch (view.kind) {
    case "cover":
      return `#${view.lang}`;
    case "topic":
      return `#${view.lang}/${view.topic}`;
    case "entry":
      return `#${view.lang}/${view.id}`;
  }
}
