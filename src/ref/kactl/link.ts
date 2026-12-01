import type { KactlView } from "./model";

const HASH = /^#?kactl(?:\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?)?$/;

/** "#kactl", "#kactl/graph", "#kactl/graph/dinic" (with or without "#"); null otherwise. */
export function parseKactlHash(hash: string): KactlView | null {
  const match = HASH.exec(hash);
  if (match === null) return null;
  const [, topic, id] = match;
  if (topic === undefined) return { kind: "home" };
  return id === undefined ? { kind: "topic", topic } : { kind: "entry", topic, id };
}

/** "#kactl", "#kactl/<topic>", "#kactl/<topic>/<id>". */
export function kactlHref(view: KactlView): string {
  switch (view.kind) {
    case "home":
      return "#kactl";
    case "topic":
      return `#kactl/${view.topic}`;
    case "entry":
      return `#kactl/${view.topic}/${view.id}`;
  }
}
