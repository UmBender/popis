// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CommandList, type CommandEntry } from "./CommandList";

describe("T90 AC-10: CommandList", () => {
  const ENTRIES: readonly CommandEntry[] = [
    {
      keys: "w",
      text: "vai ao início da próxima palavra",
      lessonId: "motion-wbe",
    },
    {
      keys: "bt",
      text: "mostra a pilha de chamadas",
      aliases: ["backtrace"],
      lessonId: "u4-backtrace",
    },
    {
      keys: "dw",
      text: "apagar palavra",
      example: "ex.: foo bar → bar",
    },
  ];

  it("renders learnable entries as .cmd buttons with kbd, text, and lição →, and non-learnable entries as plain cards", () => {
    const onLearn = vi.fn();
    const { container } = render(<CommandList entries={ENTRIES} onLearn={onLearn} />);

    const list = container.querySelector("ul.cmds");
    expect(list).not.toBeNull();

    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0]?.className).toContain("cmd");
    expect(buttons[0]?.querySelector("kbd")?.textContent).toBe("w");
    expect(buttons[0]?.textContent).toContain("vai ao início da próxima palavra");
    expect(buttons[0]?.textContent).toContain("lição →");

    expect(buttons[1]?.textContent).toContain("backtrace");

    fireEvent.click(buttons[0]!);
    expect(onLearn).toHaveBeenCalledWith("motion-wbe");
    fireEvent.click(buttons[1]!);
    expect(onLearn).toHaveBeenCalledWith("u4-backtrace");

    const plain = container.querySelector(".cmd.cmd-plain");
    expect(plain).not.toBeNull();
    expect(plain?.tagName).not.toBe("BUTTON");
    expect(plain?.querySelector("kbd")?.textContent).toBe("dw");
    expect(plain?.textContent).toContain("apagar palavra");
    expect(plain?.textContent).toContain("foo bar → bar");
    expect(plain?.textContent).not.toContain("lição →");
    expect(screen.queryByRole("button", { name: "aprender" })).toBeNull();
  });

  it("renders all entries as plain cards when onLearn is omitted", () => {
    const { container } = render(<CommandList entries={ENTRIES} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(container.querySelectorAll(".cmd.cmd-plain")).toHaveLength(3);
  });
});
