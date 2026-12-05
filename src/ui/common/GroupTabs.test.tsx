// @vitest-environment jsdom
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { GroupTabs, type GroupTab } from "./GroupTabs";

const TABS: readonly GroupTab<"text" | "typing" | "typing-weak">[] = [
  { id: "text", label: "Texto" },
  { id: "typing", label: "Código" },
  { id: "typing-weak", label: "Pontos fracos" },
];

function ControlledTabs({ initial = "text" as "text" | "typing" | "typing-weak" }) {
  const [active, setActive] = useState(initial);
  return <GroupTabs title="Digitação" tabs={TABS} active={active} onSelect={setActive} />;
}

describe("T87 AC-6: GroupTabs", () => {
  it("renders group h1 in data-panel=title and nav buttons with aria-pressed", () => {
    render(<GroupTabs title="Digitação" tabs={TABS} active="typing" onSelect={vi.fn()} />);

    const header = document.querySelector('[data-panel="title"]');
    expect(header).not.toBeNull();
    expect(within(header as HTMLElement).getByRole("heading", { level: 1 }).textContent).toBe(
      "Digitação",
    );

    const nav = screen.getByRole("navigation", { name: "Digitação" });
    expect(nav.className).toContain("group-tabs");
    const buttons = within(nav).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Texto", "Código", "Pontos fracos"]);
    expect(buttons[0]?.getAttribute("aria-pressed")).toBe("false");
    expect(buttons[1]?.getAttribute("aria-pressed")).toBe("true");
    expect(buttons[2]?.getAttribute("aria-pressed")).toBe("false");
  });

  it("calls onSelect on click, Enter and Space", () => {
    const onSelect = vi.fn();
    render(<GroupTabs title="Digitação" tabs={TABS} active="text" onSelect={onSelect} />);

    const codeBtn = screen.getByRole("button", { name: "Código" });
    fireEvent.click(codeBtn);
    expect(onSelect).toHaveBeenLastCalledWith("typing");

    const weakBtn = screen.getByRole("button", { name: "Pontos fracos" });
    weakBtn.focus();
    fireEvent.keyDown(weakBtn, { key: "Enter" });
    expect(onSelect).toHaveBeenLastCalledWith("typing-weak");

    fireEvent.keyDown(codeBtn, { key: " " });
    expect(onSelect).toHaveBeenLastCalledWith("typing");
  });

  it("navigates across tabs with ArrowLeft, ArrowRight, Home and End and keeps focus on active tab", () => {
    render(<ControlledTabs initial="text" />);

    const textBtn = screen.getByRole("button", { name: "Texto" });
    const codeBtn = screen.getByRole("button", { name: "Código" });
    const weakBtn = screen.getByRole("button", { name: "Pontos fracos" });

    textBtn.focus();
    fireEvent.keyDown(textBtn, { key: "ArrowRight" });
    expect(codeBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(codeBtn);

    fireEvent.keyDown(codeBtn, { key: "ArrowRight" });
    expect(weakBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(weakBtn);

    fireEvent.keyDown(weakBtn, { key: "ArrowRight" });
    expect(textBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(textBtn);

    fireEvent.keyDown(textBtn, { key: "ArrowLeft" });
    expect(weakBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(weakBtn);

    fireEvent.keyDown(weakBtn, { key: "Home" });
    expect(textBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(textBtn);

    fireEvent.keyDown(textBtn, { key: "End" });
    expect(weakBtn.getAttribute("aria-pressed")).toBe("true");
    expect(document.activeElement).toBe(weakBtn);
  });

  it("focuses the active tab button on mount when autoFocusActive is true", () => {
    render(
      <GroupTabs
        title="Digitação"
        tabs={TABS}
        active="typing"
        onSelect={vi.fn()}
        autoFocusActive
      />,
    );
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Código" }));
  });
});
