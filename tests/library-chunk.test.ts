// The library data stays out of the initial chunk (T146, AC-5): one real build,
// kept in memory, with the app and the library loader as entries.
import { build } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

type Chunk = {
  readonly type: "chunk" | "asset";
  readonly fileName: string;
  readonly name?: string;
  readonly code?: string;
  readonly isEntry?: boolean;
  readonly imports?: readonly string[];
  readonly dynamicImports?: readonly string[];
};

/** A line only the library's .cpp files carry. */
const MARK = "SPDX-License-Identifier: MIT";

let chunks = new Map<string, Chunk>();

/** The entry `name` and everything it imports statically. */
function initial(name: string): readonly Chunk[] {
  const entry = [...chunks.values()].find((c) => c.isEntry && c.name === name);
  if (!entry) throw new Error(`no entry chunk ${name}`);
  const seen = new Set([entry]);
  for (const chunk of seen) {
    for (const file of chunk.imports ?? []) seen.add(chunks.get(file)!);
  }
  return [...seen];
}

const marked = (list: readonly Chunk[]) =>
  list.filter((c) => c.code?.includes(MARK)).map((c) => c.fileName);

beforeAll(async () => {
  const result = (await build({
    logLevel: "silent",
    build: {
      write: false,
      rollupOptions: {
        input: { app: "index.html", library: "src/lib/load.ts" },
        preserveEntrySignatures: "strict",
      },
    },
  })) as unknown as { readonly output: readonly Chunk[] };
  chunks = new Map(result.output.map((c) => [c.fileName, c]));
}, 180_000);

describe("library chunk", () => {
  it("initial chunks of the app do not carry library code", () => {
    expect(marked(initial("app"))).toEqual([]);
  });

  it("loadLibrary brings the entries in a lazy chunk", () => {
    const start = initial("library");
    const lazy = start.flatMap((c) => c.dynamicImports ?? []).map((file) => chunks.get(file)!);

    expect(marked(start)).toEqual([]);
    expect(marked(lazy)).not.toEqual([]);
  });
});
