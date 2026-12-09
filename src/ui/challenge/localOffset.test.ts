import { afterEach, describe, expect, it, vi } from "vitest";
import { localOffsetMin } from "./localOffset";

const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("localOffsetMin", () => {
  it.each([
    ["America/Sao_Paulo", -180],
    ["Asia/Kolkata", 330],
    ["UTC", 0],
  ])("%s is %i minutes from UTC", (zone, minutes) => {
    vi.stubEnv("TZ", zone);

    expect(localOffsetMin(NOON)).toBe(minutes);
  });

  it("an offset written as bare GMT is zero", () => {
    vi.spyOn(Intl.DateTimeFormat.prototype, "format", "get").mockReturnValue(
      () => "12/8/2026, GMT",
    );

    expect(localOffsetMin(NOON)).toBe(0);
  });
});
