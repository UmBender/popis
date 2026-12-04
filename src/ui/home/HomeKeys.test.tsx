// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { manualClock } from "../../core/clock";
import { memoryStore } from "../../storage/history";
import { App } from "../App";

describe("home screen keys", () => {
  it("shift enter on the home neither starts nor leaves it", () => {
    render(
      <App
        clock={manualClock()}
        store={memoryStore()}
        newSeed={() => 1}
        fetchData={() => Promise.reject(new Error("offline"))}
      />,
    );
    fireEvent.keyDown(window, { key: "Enter", shiftKey: true });
    expect(screen.getByRole("heading", { level: 1, name: "Início" })).toBeTruthy();
  });
});
