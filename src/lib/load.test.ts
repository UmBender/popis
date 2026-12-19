import { describe, expect, it } from "vitest";
import { libraryEntries } from "./entries";
import { loadLibrary } from "./load";

describe("loadLibrary", () => {
  it("loadLibrary called resolves to the registry entries", async () => {
    const entries = await loadLibrary();

    expect(entries).toBe(libraryEntries);
    expect(entries.length).toBeGreaterThanOrEqual(7);
  });
});
