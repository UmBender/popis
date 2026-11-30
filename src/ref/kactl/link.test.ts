import { describe, expect, it } from "vitest";
import { parseRefHash } from "../link";
import { kactlHref, parseKactlHash } from "./link";
import type { KactlView } from "./model";

// T63 AC-7: "#kactl", "#kactl/<topic>" and "#kactl/<topic>/<id>" open the KACTL area.

describe("parseKactlHash", () => {
  it("parseKactlHash reads home, topic and entry hashes with or without #", () => {
    expect(parseKactlHash("#kactl")).toEqual({ kind: "home" });
    expect(parseKactlHash("kactl")).toEqual({ kind: "home" });
    expect(parseKactlHash("#kactl/graph")).toEqual({ kind: "topic", topic: "graph" });
    expect(parseKactlHash("#kactl/graph/dinic")).toEqual({
      kind: "entry",
      topic: "graph",
      id: "dinic",
    });
    expect(parseKactlHash("kactl/number-theory/euclid-java")).toEqual({
      kind: "entry",
      topic: "number-theory",
      id: "euclid-java",
    });
    expect(parseKactlHash("#kactl/graph/2sat")).toEqual({
      kind: "entry",
      topic: "graph",
      id: "2sat",
    });
  });

  it("parseKactlHash rejects any other hash", () => {
    for (const hash of [
      "",
      "#",
      "#kactl/",
      "#kactl/graph/",
      "#kactl//dinic",
      "#kactl/Graph",
      "#kactl/graph/Dinic",
      "#kactl/graph/dinic/x",
      "#kactl/a_b",
      "#kactlx",
      "#xkactl",
      "#cpp/sort",
      "#py/bisect_left",
    ]) {
      expect(parseKactlHash(hash), hash).toBeNull();
    }
  });

  it("C++ and Python hashes never read a KACTL hash", () => {
    expect(parseRefHash("#kactl/graph")).toBeNull();
    expect(parseRefHash("#kactl/graph/dinic")).toBeNull();
  });
});

describe("kactlHref", () => {
  it("kactlHref writes the hash of each view and parses back to it", () => {
    const views: readonly KactlView[] = [
      { kind: "home" },
      { kind: "topic", topic: "data-structures" },
      { kind: "entry", topic: "graph", id: "dinic" },
    ];
    expect(views.map(kactlHref)).toEqual([
      "#kactl",
      "#kactl/data-structures",
      "#kactl/graph/dinic",
    ]);
    for (const view of views) expect(parseKactlHash(kactlHref(view))).toEqual(view);
  });
});
