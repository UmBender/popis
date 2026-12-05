// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { manualClock } from "../../core/clock";
import { memoryStore } from "../../storage/history";
import { App } from "../App";
import { SHELL_KEY } from "../shell/prefs";
import { folderOf } from "../shell/sections";
import { leaveHome, rememberedItem } from "./leaveHome";

const homeHeading = () => screen.queryByRole("heading", { level: 1, name: "Início" });

describe("leaveHome helper", () => {
  it("leaveHome opens a closed folder to reach the remembered item", () => {
    const store = memoryStore({
      [SHELL_KEY]: JSON.stringify({ item: "contests", closed: [folderOf("contests").id] }),
    });
    render(<App clock={manualClock()} store={store} newSeed={() => 1} />);
    expect(rememberedItem(store)).toBe("contests");
    expect(homeHeading()).not.toBeNull();
    leaveHome(store);
    expect(homeHeading()).toBeNull();
  });

  it("leaveHome called off the home does nothing", () => {
    const store = memoryStore();
    render(<App clock={manualClock()} store={store} newSeed={() => 1} />);
    leaveHome(store);
    const heading = screen.getByRole("heading", { level: 1 }).textContent;
    leaveHome(store);
    expect(homeHeading()).toBeNull();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(heading);
  });
});
