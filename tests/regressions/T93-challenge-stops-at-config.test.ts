// @vitest-environment jsdom
// Bug: outside Cálculo, "Começar desafio" stopped at the drill's
// configuration screen. The challenge round should start right away.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { challengeChecksum } from "../../src/challenge/checksum";
import { encodeChallenge } from "../../src/challenge/codec";
import { defaultChallengeConfig } from "../../src/challenge/drills";
import { manualClock } from "../../src/core/clock";
import { memoryStore } from "../../src/storage/history";
import { App } from "../../src/ui/App";

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", window.location.pathname);
});

describe("regression T93 challenge-stops-at-config", () => {
  it.each([
    "vim-motion",
    "vim-edit",
    "gdb-commands",
    "gdb-output",
    "shell-commands",
    "regex-practice",
    "compile-read",
    "wa-hunt",
    "stl",
    "icpc",
    "typing",
    "text",
  ] as const)("%s challenge leaves no start button to press", (drill) => {
    const config = defaultChallengeConfig(drill);
    const checksum = challengeChecksum(drill, config, 7);
    window.location.hash = encodeChallenge({ v: 1, drill, config, seed: 7, checksum });
    render(createElement(App, { clock: manualClock(0), store: memoryStore(), newSeed: () => 1 }));

    fireEvent.click(screen.getByRole("button", { name: "Começar desafio" }));

    expect(document.querySelector('.screen.config button.start[type="submit"]')).toBeNull();
  });
});
