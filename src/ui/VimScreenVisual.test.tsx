// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { memoryStore } from "../storage/history";
import { VIM_EDIT_SETTINGS_KEY } from "../storage/vim";
import { generateEditForLevel } from "../vim/drills/edit";
import type { EditSelection } from "../vim/edit-levels";
import { parseKeys } from "../vim/keys";
import { VimScreen } from "./VimScreen";

// T15 AC-7 and AC-8 (screen): the mode names, the selection, the command line
// in the status bar, the new commands in the panel and the new kinds.

const SEED = 21;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function setup(level: EditSelection = 4, seed = SEED, start = true) {
  const store = memoryStore({
    [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({ drill: "edit", durationS: 60, level }),
  });
  render(<VimScreen clock={manualClock()} store={store} newSeed={() => seed} onBack={vi.fn()} />);
  if (start) fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Teclas do Vim" });
const status = () => screen.getByTestId("vim-status").textContent ?? "";

const EVENT_KEYS: Record<string, string> = {
  "<CR>": "Enter",
  "<Esc>": "Escape",
  "<BS>": "Backspace",
};

/** Returns whether the last key was prevented (so it never reaches the browser). */
function press(keys: string): boolean {
  let prevented = true;
  for (const key of parseKeys(keys)) {
    const ctrl = /^<C-(.)>$/.exec(key);
    const init = ctrl ? { key: ctrl[1], ctrlKey: true } : { key: EVENT_KEYS[key] ?? key };
    prevented = !fireEvent.keyDown(box(), init);
  }
  return prevented;
}

describe("VimScreen visual mode", () => {
  it("the status line names the visual modes", () => {
    setup();
    press("v");
    expect(status()).toContain("VISUAL");
    press("<Esc>V");
    expect(status()).toContain("V-LINE");
    press("<Esc><C-v>");
    expect(status()).toContain("V-BLOCK");
    press("<Esc>");
    expect(status()).toContain("NORMAL");
  });

  it("Ctrl+V is a Vim key: it is prevented, not pasted", () => {
    setup();
    expect(press("<C-v>")).toBe(true);
  });

  it("marks the selected characters", () => {
    setup();
    press("gg0v");
    expect(screen.getByTestId("vim-code").querySelectorAll(".vim-selected")).toHaveLength(1);
    press("ll");
    expect(screen.getByTestId("vim-code").querySelectorAll(".vim-selected")).toHaveLength(3);
  });

  it("marks a block as a rectangle", () => {
    setup();
    press("gg0<C-v>jl");
    expect(screen.getByTestId("vim-code").querySelectorAll(".vim-selected")).toHaveLength(4);
  });

  it("shows the command line in the status bar", () => {
    setup();
    press(":s/a");
    expect(status()).toContain(":s/a");
    expect(status()).not.toContain("NORMAL");
    press("<Esc>");
    expect(status()).toContain("NORMAL");
  });

  it("shows the range that : adds in visual mode", () => {
    setup();
    press("V:");
    expect(status()).toContain(":'<,'>");
  });

  it("the commands panel explains each new command with an example", () => {
    setup(4, SEED, false);
    const panel = screen.getByRole<HTMLDetailsElement>("group", { name: "Comandos" });
    fireEvent.click(panel.querySelector("summary")!);
    for (const keys of ["v", "V", "<C-v>", "gv", "<C-v>I", "<C-v>$A", ">>", "J", ":s", ":%s"]) {
      expect(within(panel).getByText(keys, { selector: "kbd" })).toBeTruthy();
    }
    expect(panel.textContent).toContain("// ");
  });

  it("typing the reference of a block edit finishes it", () => {
    let seed = SEED;
    while (generateEditForLevel(seed, 0, 4).kind !== "comment-block") seed++;
    setup(4, seed);
    const first = generateEditForLevel(seed, 0, 4);
    expect(screen.getByTestId("vim-code").dataset["editIndex"]).toBe("0");
    press(first.reference);
    expect(screen.getByTestId("vim-code").dataset["editIndex"]).toBe("1");
  });
});
