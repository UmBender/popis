import { describe, expect, it } from "vitest";
import { snappyDecompress } from "./snappy";

const text = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
const ascii = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));

describe("snappyDecompress", () => {
  it("snappy decoder matches known vectors", () => {
    const a100 = "a".repeat(100);
    const b200 = "b".repeat(200);
    const c300 = "c".repeat(300);
    const abc260 = Array.from({ length: 260 }, (_, i) => String.fromCharCode(97 + (i % 26))).join(
      "",
    );
    const vectors: readonly (readonly [string, readonly number[], string])[] = [
      ["empty", [0x00], ""],
      ["short literal", [0x03, 0x08, ...ascii("abc")], "abc"],
      [
        "overlapping copy with 1-byte offset",
        [0x0c, 0x0c, ...ascii("abcd"), 0x11, 0x04],
        "abcdabcdabcd",
      ],
      ["copy with 2-byte offset", [0x09, 0x08, ...ascii("xyz"), 0x16, 0x03, 0x00], "xyzxyzxyz"],
      ["copy with 4-byte offset", [0x04, 0x04, ...ascii("hi"), 0x07, 0x02, 0, 0, 0], "hihi"],
      ["literal with 1-byte length", [0x64, 0xf0, 99, ...ascii(a100)], a100],
      ["two-byte varint length", [0xc8, 0x01, 0xf0, 199, ...ascii(b200)], b200],
      ["literal with 2-byte length", [0xac, 0x02, 0xf4, 0x2b, 0x01, ...ascii(c300)], c300],
      ["literal with 3-byte length", [0x05, 0xf8, 4, 0, 0, ...ascii("hello")], "hello"],
      ["literal with 4-byte length", [0x05, 0xfc, 4, 0, 0, 0, ...ascii("hello")], "hello"],
      [
        "copy with high offset bits in the tag",
        [0x88, 0x02, 0xfc, 0x03, 0x01, 0, 0, ...ascii(abc260), 0x21, 0x00],
        abc260 + abc260.slice(4, 8),
      ],
    ];

    for (const [name, input, expected] of vectors) {
      expect(text(snappyDecompress(new Uint8Array(input))), name).toBe(expected);
    }
  });

  it("snappy decoder rejects malformed input", () => {
    const bad: readonly (readonly [string, readonly number[]])[] = [
      ["no input", []],
      ["truncated varint", [0x80]],
      ["truncated literal", [0x03, 0x08, 0x61]],
      ["truncated literal length", [0x64, 0xf0]],
      ["copy before any output", [0x04, 0x01, 0x01]],
      ["copy with offset zero", [0x05, 0x00, 0x61, 0x01, 0x00]],
      ["truncated 2-byte offset", [0x06, 0x00, 0x61, 0x16, 0x01]],
      ["truncated 4-byte offset", [0x03, 0x00, 0x61, 0x07, 0x01, 0x00]],
      ["output shorter than declared", [0x05, 0x08, ...ascii("abc")]],
      ["output longer than declared", [0x02, 0x08, ...ascii("abc")]],
    ];

    for (const [name, input] of bad) {
      expect(() => snappyDecompress(new Uint8Array(input)), name).toThrow(Error);
    }
  });
});
