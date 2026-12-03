import { describe, expect, it } from "vitest";
import { docsLabel, LANG_DOCS_HOST } from "./langs";

// T62 AC-6: the docs link is named after its site; rope points to the GCC manual (ADR-T62-1).

describe("docsLabel", () => {
  it("docsLabel names the language site for its own host", () => {
    expect(LANG_DOCS_HOST).toEqual({ cpp: "en.cppreference.com", py: "docs.python.org" });
    expect(docsLabel("cpp", "https://en.cppreference.com/w/cpp/container/vector")).toBe(
      "cppreference",
    );
    expect(docsLabel("py", "https://docs.python.org/3.9/library/heapq.html")).toBe(
      "docs.python.org",
    );
  });

  it("docsLabel names any other host by its hostname", () => {
    expect(docsLabel("cpp", "https://gcc.gnu.org/onlinedocs/libstdc++/manual/ext_sgi.html")).toBe(
      "gcc.gnu.org",
    );
    expect(docsLabel("py", "https://en.cppreference.com/w/cpp/container/vector")).toBe(
      "en.cppreference.com",
    );
    expect(docsLabel("cpp", "https://example.org/x")).toBe("example.org");
  });
});
