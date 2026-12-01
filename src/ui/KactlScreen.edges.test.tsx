// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KactlScreen } from "./KactlScreen";

const scrollIntoView = vi.fn();

const openFirstTopic = () => {
  fireEvent.click(within(screen.getByRole("list", { name: "Tópicos" })).getByText("Grafos"));
};

const screenTopAt = (top: number) => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top } as DOMRect);
};

beforeEach(() => {
  history.replaceState(null, "", "/");
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

describe("KactlScreen scroll", () => {
  it("navigation from a scrolled-down screen goes back to its top", () => {
    render(<KactlScreen />);
    screenTopAt(-200);

    openFirstTopic();

    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });

  it("navigation with the top in sight does not scroll", () => {
    render(<KactlScreen />);
    screenTopAt(40);

    openFirstTopic();

    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
