// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { challengeChecksum } from "../../challenge/checksum";
import { decodeChallenge, encodeChallenge } from "../../challenge/codec";
import { defaultChallengeConfig } from "../../challenge/drills";
import { manualClock } from "../../core/clock";
import { memoryStore } from "../../storage/history";
import { loadRegexResults } from "../../storage/regex";
import { App } from "../App";
import { pickItem } from "../testing/leaveHome";

const START = Date.UTC(2026, 11, 8, 12, 0, 0);

function regexHash(): string {
  const config = defaultChallengeConfig("regex-practice");
  return encodeChallenge({
    v: 1,
    drill: "regex-practice",
    config,
    seed: 7,
    checksum: challengeChecksum("regex-practice", config, 7),
  });
}

let writeText: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;

beforeEach(() => {
  writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", window.location.pathname);
});

function renderApp(store = memoryStore()) {
  render(<App clock={manualClock(START)} store={store} newSeed={() => 5} />);
  return store;
}

function playRegexChallenge() {
  window.location.hash = regexHash();
  const store = renderApp();
  fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
  for (let i = 0; i < 5; i++) {
    fireEvent.click(screen.getByRole("button", { name: "Pular" }));
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
  }
  return store;
}

describe("challenge flows outside Cálculo", () => {
  it("regex challenge round ends with the challenge result and records history", () => {
    const store = playRegexChallenge();

    expect(screen.getByRole("region", { name: "Resultado do desafio" })).toBeTruthy();
    expect(loadRegexResults(store)).toHaveLength(1);
  });

  it("copying the result of a regex challenge puts it on the clipboard", () => {
    playRegexChallenge();
    const result = screen.getByRole("region", { name: "Resultado do desafio" });

    fireEvent.click(within(result).getByRole("button", { name: "Copiar resultado" }));

    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("popis · desafio"));
  });

  it("Jogar de novo after a regex challenge leaves challenge mode", () => {
    playRegexChallenge();

    fireEvent.click(
      within(screen.getByRole("region", { name: "Resultado do desafio" })).getByRole("button", {
        name: "Jogar de novo",
      }),
    );

    expect(screen.queryByRole("region", { name: "Resultado do desafio" })).toBeNull();
  });

  it("challenge link pasted while the app is open opens the lobby and clears the hash", () => {
    renderApp();

    act(() => {
      window.history.replaceState(null, "", regexHash());
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    });

    expect(screen.getByRole("heading", { level: 1, name: "Desafio" })).toBeTruthy();
    expect(window.location.hash).toBe("");
  });

  it("Desafiar opens and closes the panel, and +5 min is written into the link", () => {
    renderApp();
    pickItem("arithmetic");
    const toggle = screen.getByRole("button", { name: "Desafiar" });
    fireEvent.click(toggle);
    fireEvent.click(screen.getByRole("radio", { name: "+5 min" }));

    fireEvent.click(screen.getByRole("button", { name: "Copiar link" }));
    fireEvent.click(toggle);

    const link = writeText.mock.calls[0]![0];
    const decoded = decodeChallenge(link.slice(link.indexOf("#")));
    expect(decoded?.ok === true && decoded.challenge.startAt).toBe(START + 5 * 60_000);
    expect(screen.queryByRole("region", { name: "Desafio" })).toBeNull();
  });

  it("refused clipboard leaves the result on screen", async () => {
    writeText.mockImplementation(() => Promise.reject(new Error("denied")));
    playRegexChallenge();
    const result = screen.getByRole("region", { name: "Resultado do desafio" });

    await act(async () => {
      fireEvent.click(within(result).getByRole("button", { name: "Copiar resultado" }));
      await Promise.resolve();
    });

    expect(screen.getByRole("region", { name: "Resultado do desafio" })).toBeTruthy();
  });
});
