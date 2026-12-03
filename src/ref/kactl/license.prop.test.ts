import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { classifyLicense, MAINTAINER_PERMITTED } from "./license";

// T63 AC-1: no field value other than the five accepted ones ever publishes code.

const ACCEPTED = new Set([
  "CC0",
  "Unlicense",
  "MIT",
  "Boost Software License",
  "GNU Free Documentation License 1.2",
]);
const PATHS = ["geometry/FastDelaunay.h", "numerical/Simplex.h", "graph/Dinic.h"];

const field = fc.oneof(
  fc.string(),
  fc.constantFrom(...ACCEPTED, "Unknown", "constructor", "__proto__", "valueOf"),
  fc
    .tuple(fc.constantFrom(...ACCEPTED), fc.string({ maxLength: 3 }), fc.string({ maxLength: 3 }))
    .map(([v, a, b]) => `${a}${v}${b}`),
);

describe("classifyLicense properties", () => {
  it("classifyLicense publishes code only for an accepted trimmed field", () => {
    fc.assert(
      fc.property(field, fc.constantFrom(...PATHS), (value, path) => {
        const result = classifyLicense(value, path);
        const trimmed = value.trim();
        if (result.kind === "full") {
          expect(ACCEPTED.has(trimmed)).toBe(true);
          if (trimmed === "MIT") expect(path).toBe("geometry/FastDelaunay.h");
        } else {
          const expectedReason =
            trimmed === "Unknown"
              ? "unknown"
              : trimmed === "MIT"
                ? "unconfirmed"
                : ACCEPTED.has(trimmed)
                  ? null
                  : "unrecognised";
          expect(result.reason).toBe(expectedReason);
        }
      }),
    );
  });

  it("classifyLicense never publishes a file without the field", () => {
    fc.assert(
      fc.property(fc.string(), (path) => {
        expect(classifyLicense(undefined, path)).toEqual({ kind: "link", reason: "missing" });
      }),
    );
  });

  // T71 AC-1: the permission only turns link-only results of permitted paths into the new class.
  it("classifyLicense with permission differs from the T63 table only on permitted link-only paths", () => {
    const paths = fc.oneof(fc.constantFrom(...PATHS, ...MAINTAINER_PERMITTED), fc.string());
    fc.assert(
      fc.property(
        fc.option(field, { nil: undefined }),
        paths,
        fc.array(paths, { maxLength: 4 }),
        (value, path, extra) => {
          const permitted = [...MAINTAINER_PERMITTED, ...extra];
          const base = classifyLicense(value, path);
          const withPermission = classifyLicense(value, path, permitted);
          if (base.kind === "link" && permitted.includes(path)) {
            expect(withPermission).toEqual({
              kind: "full",
              license: "maintainer-permission",
              notice: null,
            });
          } else {
            expect(withPermission).toEqual(base);
          }
        },
      ),
    );
  });
});
