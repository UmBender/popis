// @vitest-environment jsdom
// Bug: in a Vim, GDB, Shell or Regex lesson, the lesson's Esc listener ran before
// the one of the shell, so Esc with the narrow menu open left the lesson and kept
// the menu open. With the menu open, Esc must only close the menu.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { manualClock } from "../../src/core/clock";
import { memoryStore } from "../../src/storage/history";
import { App } from "../../src/ui/App";

afterEach(cleanup);

describe("regression T141 lesson esc open menu", () => {
  it.each(["Aprender", "Aprender (GDB)", "Aprender (Shell)", "Aprender (Regex)"])(
    "Esc with the menu open over a lesson of %s closes only the menu",
    (radio) => {
      render(<App clock={manualClock(0)} store={memoryStore()} newSeed={() => 11} narrow={true} />);
      fireEvent.click(screen.getByRole("button", { name: "Menu" }));
      fireEvent.click(screen.getByRole("radio", { name: radio }));
      fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
      fireEvent.click(screen.getByRole("button", { name: "Menu" }));
      expect(screen.getByRole("dialog", { name: "Treinos" })).toBeTruthy();

      fireEvent.keyDown(document.activeElement!, { key: "Escape" });

      expect(screen.queryByRole("dialog", { name: "Treinos" })).toBeNull();
      expect(document.querySelector(".lesson-frame")).not.toBeNull();
    },
  );
});
