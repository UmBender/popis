import { afterEach, describe, expect, it, vi } from "vitest";
import { localOffsetMin } from "./localOffset";

const NOON = Date.UTC(2026, 11, 8, 12, 0, 0);

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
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
    class BareGmt {
      format = () => "12/8/2026, GMT";
    }
    vi.stubGlobal("Intl", { DateTimeFormat: BareGmt });

    expect(localOffsetMin(NOON)).toBe(0);
  });
});
