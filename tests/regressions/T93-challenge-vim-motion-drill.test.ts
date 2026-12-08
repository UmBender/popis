// @vitest-environment jsdom
// Bug: opening a vim-motion challenge showed the Edição drill when Edição was
// the last Vim drill used. A vim-motion challenge must open the motion drill.
import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { challengeChecksum } from "../../src/challenge/checksum";
import { encodeChallenge } from "../../src/challenge/codec";
import { defaultChallengeConfig } from "../../src/challenge/drills";
import { manualClock } from "../../src/core/clock";
import { memoryStore } from "../../src/storage/history";
import { DEFAULT_VIM_EDIT_SETTINGS, VIM_EDIT_SETTINGS_KEY } from "../../src/storage/vim";
import { App } from "../../src/ui/App";

describe("regression T93 challenge-vim-motion-drill", () => {
  afterEach(() => {
    cleanup();
    window.history.replaceState(null, "", window.location.pathname);
  });

  it("vim-motion challenge opens the motion drill even when Edição was the last Vim drill", () => {
    const config = defaultChallengeConfig("vim-motion");
    const hash = encodeChallenge({
      v: 1,
      drill: "vim-motion",
      config,
      seed: 3,
      checksum: challengeChecksum("vim-motion", config, 3),
    });
    const store = memoryStore({
      [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ ...DEFAULT_VIM_EDIT_SETTINGS, drill: "edit" }),
    });
    window.location.hash = hash;
    render(createElement(App, { clock: manualClock(0), store, newSeed: () => 1 }));
    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));
    expect(screen.queryByText(/Leve o cursor até o alvo/)).not.toBeNull();
    expect(screen.queryByText(/Deixe o texto igual ao depois/)).toBeNull();
  });
});
