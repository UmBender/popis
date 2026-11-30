import type { KactlView } from "./model";

/** "#kactl", "#kactl/graph", "#kactl/graph/dinic" (with or without "#"); null otherwise. */
export function parseKactlHash(hash: string): KactlView | null {
  throw new Error(`todo ${hash}`);
}

/** "#kactl", "#kactl/<topic>", "#kactl/<topic>/<id>". */
export function kactlHref(view: KactlView): string {
  throw new Error(`todo ${view.kind}`);
}
