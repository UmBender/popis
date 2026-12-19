import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { GROUPS } from "../../lib/model";
import { LIBRARY_TOPICS, libraryHref, parseLibraryHash, type LibraryView } from "./libraryLink";

describe("T151 AC-1 library links", () => {
  it.each<[string, LibraryView | null]>([
    ["#lib", { kind: "home" }],
    ["#lib/structures", { kind: "topic", group: "structures" }],
    ["#lib/structures/dsu", { kind: "entry", group: "structures", id: "dsu" }],
    ["#lib/nothing", { kind: "home" }],
    ["#lib/nothing/dsu", { kind: "home" }],
    ["#library", null],
    ["#kactl", null],
    ["#cpp/x", null],
    ["", null],
  ])("parseLibraryHash reads %j", (hash, view) => {
    expect(parseLibraryHash(hash)).toEqual(view);
  });

  it("libraryHref and parseLibraryHash round-trip every view", () => {
    const group = fc.constantFrom(...GROUPS);
    const view = fc.oneof(
      fc.constant<LibraryView>({ kind: "home" }),
      group.map((g): LibraryView => ({ kind: "topic", group: g })),
      fc
        .tuple(group, fc.stringMatching(/^[a-z0-9-]{1,20}$/))
        .map(([g, id]): LibraryView => ({ kind: "entry", group: g, id })),
    );
    fc.assert(
      fc.property(view, (v) => {
        expect(parseLibraryHash(libraryHref(v))).toEqual(v);
      }),
    );
  });

  it("every group has a topic title", () => {
    expect(GROUPS.map((g) => LIBRARY_TOPICS[g])).toEqual([
      "Infra",
      "Estruturas",
      "Grafos",
      "Matemática",
      "Strings",
      "Geometria",
      "Técnicas",
    ]);
  });
});
