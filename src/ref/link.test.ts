import { describe, expect, it } from "vitest";
import { parseRefHash, parseRefView, refHref, refLink } from "./link";

// T46 AC-6 & T101 AC-3: three-level view routing while preserving parseRefHash and refLink.

describe("ref links", () => {
  it("refLink gives the hash of a known entry", () => {
    expect(refLink("cpp/lower_bound")).toBe("#cpp/lower_bound");
    expect(refLink("cpp/priority_queue")).toBe("#cpp/priority_queue");
    expect(refLink("py/bisect_left")).toBe("#py/bisect_left");
    expect(refLink("py/heapq_min")).toBe("#py/heapq_min");
  });

  it("refLink throws on an unknown entry", () => {
    expect(() => refLink("cpp/no_such_entry")).toThrow(/cpp\/no_such_entry/);
    expect(() => refLink("py/no_such_entry")).toThrow(/py\/no_such_entry/);
    expect(() => refLink("python/len")).toThrow();
    expect(() => refLink("lower_bound")).toThrow();
  });

  it("parseRefHash reads lang and id", () => {
    expect(parseRefHash("#cpp/lower_bound")).toEqual({ lang: "cpp", id: "lower_bound" });
    expect(parseRefHash("cpp/set")).toEqual({ lang: "cpp", id: "set" });
    expect(parseRefHash("#py/bisect_left")).toEqual({ lang: "py", id: "bisect_left" });
    expect(parseRefHash("py/deque")).toEqual({ lang: "py", id: "deque" });
  });

  it("parseRefHash rejects other hashes", () => {
    for (const hash of ["", "#", "#cpp", "#cpp/", "#rust/vec", "#cpp/a/b", "#cpp/Bad Id"]) {
      expect(parseRefHash(hash), hash).toBeNull();
    }
  });

  it("parseRefView resolves cover, topic, entry and unknown fallback", () => {
    expect(parseRefView("#cpp")).toEqual({ kind: "cover", lang: "cpp" });
    expect(parseRefView("cpp")).toEqual({ kind: "cover", lang: "cpp" });
    expect(parseRefView("#py")).toEqual({ kind: "cover", lang: "py" });
    expect(parseRefView("py")).toEqual({ kind: "cover", lang: "py" });

    expect(parseRefView("#cpp/containers")).toEqual({
      kind: "topic",
      lang: "cpp",
      topic: "containers",
    });
    expect(parseRefView("py/sorting")).toEqual({ kind: "topic", lang: "py", topic: "sorting" });

    expect(parseRefView("#cpp/lower_bound")).toEqual({
      kind: "entry",
      lang: "cpp",
      id: "lower_bound",
    });
    expect(parseRefView("py/bisect_left")).toEqual({
      kind: "entry",
      lang: "py",
      id: "bisect_left",
    });

    expect(parseRefView("#cpp/no_such_entry")).toEqual({ kind: "cover", lang: "cpp" });
    expect(parseRefView("#py/no_such_entry")).toEqual({ kind: "cover", lang: "py" });

    for (const hash of [
      "",
      "#",
      "#kactl",
      "#kactl/graph",
      "#rust",
      "#rust/vec",
      "#cpp/",
      "#cpp/a/b",
      "#cpp/Bad Id",
    ]) {
      expect(parseRefView(hash), hash).toBeNull();
    }
  });

  it("refHref builds hashes for cover, topic and entry", () => {
    expect(refHref({ kind: "cover", lang: "cpp" })).toBe("#cpp");
    expect(refHref({ kind: "cover", lang: "py" })).toBe("#py");
    expect(refHref({ kind: "topic", lang: "cpp", topic: "containers" })).toBe("#cpp/containers");
    expect(refHref({ kind: "topic", lang: "py", topic: "sorting" })).toBe("#py/sorting");
    expect(refHref({ kind: "entry", lang: "cpp", id: "lower_bound" })).toBe("#cpp/lower_bound");
    expect(refHref({ kind: "entry", lang: "py", id: "bisect_left" })).toBe("#py/bisect_left");
  });
});
