// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStore, type KeyValueStore } from "../storage/history";
import type { DeflateCodec } from "../storage/profile";
import { ProfileGuest } from "./ProfileGuest";

const TAKEN_AT = Date.UTC(2026, 10, 27, 23, 30);
const PACE = { version: 1, enabled: true, goal: 0.8, targets: { "code:python": 87 } };
const BANNER = "Perfil de 27/11/2026: usando métricas de outro computador. Nada será salvo aqui.";
const NOTICE = "Link de perfil inválido: o app abriu com os dados deste navegador.";

const zlibCodec: DeflateCodec = {
  deflate: (bytes) => Promise.resolve(new Uint8Array(deflateRawSync(bytes))),
  inflate: (bytes) => Promise.resolve(new Uint8Array(inflateRawSync(bytes))),
};

/** `#perfil=v1.…` built without the code under test. */
function fragment(data: Record<string, unknown>): string {
  const profile = { app: "popis", kind: "profile", version: 1, takenAt: TAKEN_AT, data };
  const packed = deflateRawSync(Buffer.from(JSON.stringify(profile), "utf8"));
  return `#perfil=v1.${packed.toString("base64url")}`;
}

/** Stands in for the App: shows the pace it reads and writes on demand. */
function Probe({ store }: { readonly store: KeyValueStore }) {
  const [, setTick] = useState(0);
  return (
    <div>
      <output data-testid="probe">{store.getItem("popis.typing-pace") ?? "none"}</output>
      <button
        type="button"
        onClick={() => {
          store.setItem("popis.goals.v1", JSON.stringify({ x: 1 }));
          setTick((t) => t + 1);
        }}
      >
        Gravar
      </button>
      <output data-testid="goals">{store.getItem("popis.goals.v1") ?? "none"}</output>
    </div>
  );
}

function setup(hash: string, browser: KeyValueStore = memoryStore()) {
  const clearHash = vi.fn();
  render(
    <ProfileGuest hash={hash} browser={browser} codec={zlibCodec} clearHash={clearHash}>
      {(store) => <Probe store={store} />}
    </ProfileGuest>,
  );
  return { clearHash };
}

const browserPace = JSON.stringify({ version: 1, enabled: false, goal: 0.8, targets: {} });

beforeEach(() => {
  window.localStorage.clear();
});

describe("ProfileGuest", () => {
  it("guest mode seeds the session from the profile fragment", async () => {
    const browser = memoryStore({ "popis.typing-pace": browserPace });

    const { clearHash } = setup(fragment({ "popis.typing-pace": PACE }), browser);

    const banner = await screen.findByTestId("profile-guest-banner");
    expect(banner.textContent).toContain(BANNER);
    expect(screen.getByRole("button", { name: "Sair" })).toBeDefined();
    expect(JSON.parse(screen.getByTestId("probe").textContent ?? "")).toEqual(PACE);
    expect(clearHash).toHaveBeenCalled();
  });

  it("guest mode never writes to localStorage", async () => {
    const setItem = vi.fn((key: string, value: string) => {
      window.localStorage.setItem(key, value);
    });
    const browser: KeyValueStore = {
      getItem: (key) => window.localStorage.getItem(key),
      setItem,
    };
    setup(fragment({ "popis.typing-pace": PACE }), browser);
    await screen.findByTestId("profile-guest-banner");

    fireEvent.click(screen.getByRole("button", { name: "Gravar" }));

    expect(screen.getByTestId("goals").textContent).toBe(JSON.stringify({ x: 1 }));
    expect(setItem).not.toHaveBeenCalled();
    expect(window.localStorage.length).toBe(0);
  });

  it("invalid profile fragment shows a notice and opens normally", async () => {
    const browser = memoryStore({ "popis.typing-pace": browserPace });

    const { clearHash } = setup("#perfil=v1.@@@@", browser);

    const notice = await screen.findByTestId("profile-invalid-notice");
    expect(notice.textContent).toBe(NOTICE);
    expect(screen.getByTestId("probe").textContent).toBe(browserPace);
    expect(screen.queryByTestId("profile-guest-banner")).toBeNull();
    expect(clearHash).toHaveBeenCalled();
  });

  it("without a profile fragment the app opens on the browser store", () => {
    const browser = memoryStore({ "popis.typing-pace": browserPace });

    const { clearHash } = setup("#outra=1", browser);

    expect(screen.getByTestId("probe").textContent).toBe(browserPace);
    expect(screen.queryByTestId("profile-guest-banner")).toBeNull();
    expect(screen.queryByTestId("profile-invalid-notice")).toBeNull();
    expect(clearHash).not.toHaveBeenCalled();
  });

  it("leaving guest mode returns to the browser store", async () => {
    const browser = memoryStore({ "popis.typing-pace": browserPace });
    setup(fragment({ "popis.typing-pace": PACE }), browser);
    await screen.findByTestId("profile-guest-banner");

    fireEvent.click(screen.getByRole("button", { name: "Sair" }));

    expect(screen.queryByTestId("profile-guest-banner")).toBeNull();
    expect(screen.getByTestId("probe").textContent).toBe(browserPace);
  });
});
