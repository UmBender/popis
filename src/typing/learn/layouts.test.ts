import { describe, expect, it } from "vitest";
import {
  DEFAULT_KEYBOARD_LAYOUT,
  KEYBOARD_LAYOUTS,
  LAYOUTS,
  fingerFor,
  keyStroke,
} from "./layouts";

describe("layouts", () => {
  it("default layout is abnt2 and both layouts are listed", () => {
    expect(DEFAULT_KEYBOARD_LAYOUT).toBe("abnt2");
    expect(KEYBOARD_LAYOUTS).toEqual(["abnt2", "us"]);
  });

  it("every row has one shifted char and one finger per key", () => {
    for (const layout of KEYBOARD_LAYOUTS) {
      expect(LAYOUTS[layout].rows).toHaveLength(4);
      expect(LAYOUTS[layout].homeKeys).toBe("fj");
      for (const row of LAYOUTS[layout].rows) {
        expect([...row.shifted]).toHaveLength([...row.base].length);
        expect(row.fingers).toHaveLength([...row.base].length);
      }
    }
  });

  it.each([
    ["abnt2", "f", { key: "f", shift: false, finger: "left-index" }],
    ["abnt2", "ç", { key: "ç", shift: false, finger: "right-pinky" }],
    ["abnt2", "F", { key: "f", shift: true, finger: "left-index" }],
    ["abnt2", "(", { key: "9", shift: true, finger: "right-ring" }],
    ["abnt2", ":", { key: ";", shift: true, finger: "right-pinky" }],
    ["abnt2", '"', { key: "'", shift: true, finger: "left-pinky" }],
    ["abnt2", "|", { key: "\\", shift: true, finger: "left-pinky" }],
    ["abnt2", "{", { key: "[", shift: true, finger: "right-pinky" }],
    ["abnt2", "a", { key: "a", shift: false, finger: "left-pinky" }],
    ["abnt2", "e", { key: "e", shift: false, finger: "left-middle" }],
    ["abnt2", "m", { key: "m", shift: false, finger: "right-index" }],
    ["abnt2", ",", { key: ",", shift: false, finger: "right-middle" }],
    ["abnt2", " ", { key: " ", shift: false, finger: "thumb" }],
    ["us", ";", { key: ";", shift: false, finger: "right-pinky" }],
    ["us", ":", { key: ";", shift: true, finger: "right-pinky" }],
    ["us", '"', { key: "'", shift: true, finger: "right-pinky" }],
    ["us", "?", { key: "/", shift: true, finger: "right-pinky" }],
    ["us", "_", { key: "-", shift: true, finger: "right-pinky" }],
    ["us", "1", { key: "1", shift: false, finger: "left-pinky" }],
    ["us", "x", { key: "x", shift: false, finger: "left-ring" }],
    ["us", " ", { key: " ", shift: false, finger: "thumb" }],
  ] as const)("keyStroke on %s maps %j to its key, shift and finger", (layout, ch, stroke) => {
    expect(keyStroke(layout, ch)).toEqual(stroke);
    expect(fingerFor(layout, ch)).toBe(stroke.finger);
  });

  it("keyStroke returns null for a char the layout cannot type", () => {
    expect(keyStroke("us", "ç")).toBeNull();
    expect(keyStroke("abnt2", "€")).toBeNull();
    expect(fingerFor("us", "ç")).toBeNull();
  });
});
