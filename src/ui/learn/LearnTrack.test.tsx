// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LearnTrack, type LearnTrackSection } from "./LearnTrack";

afterEach(cleanup);

describe("T132 AC-1: LearnTrack", () => {
  it("renders arbitrary sections and task counts", () => {
    const sections: LearnTrackSection[] = Array.from({ length: 5 }, (_, s) => ({
      id: `sec-${s}`,
      title: `Seção ${s + 1}`,
      subtitle: `Subtítulo ${s + 1}`,
      progress: `${s}/7 concluídas`,
      status: s === 0 ? "current" : "available",
      tasks: Array.from({ length: s === 1 ? 7 : 2 }, (_, t) => ({
        id: `t-${s}-${t}`,
        title: `Tarefa ${s + 1}.${t + 1}`,
        meta: `${t}/3`,
        status: s === 0 && t === 0 ? "current" : "available",
        onSelect: () => undefined,
      })),
    }));

    render(<LearnTrack sections={sections} />);

    const region = screen.getByRole("region", { name: "Trilha" });
    const items = within(region).getAllByRole("listitem", { name: /Seção/ });
    expect(items).toHaveLength(5);
    expect(within(items[1]!).getAllByRole("button")).toHaveLength(7);
    expect(within(items[1]!).getByText("Subtítulo 2")).toBeTruthy();
    expect(within(items[1]!).getByText("1/7 concluídas")).toBeTruthy();
    expect(within(items[1]!).getByText("Tarefa 2.7")).toBeTruthy();
    expect(within(items[1]!).getByText("6/3")).toBeTruthy();
  });

  it("collapses completed sections in details and expands on click", () => {
    const onSelect = vi.fn();
    render(
      <LearnTrack
        sections={[
          {
            id: "done-sec",
            title: "Fundamentos",
            subtitle: "Iniciais",
            progress: "2/2 concluídas",
            status: "done",
            tasks: [
              { id: "a", title: "Lição A", meta: "✓", status: "done", onSelect },
              { id: "b", title: "Lição B", meta: "✓", status: "done", onSelect },
            ],
          },
          {
            id: "done-min",
            title: "Prática extra",
            status: "done",
            tasks: [{ id: "m", title: "Lição M", status: "done", onSelect }],
          },
          {
            id: "done-open",
            title: "Extras",
            progress: "1/1 concluídas",
            status: "done",
            collapsible: false,
            tasks: [{ id: "c", title: "Lição C", meta: "✓", status: "done", onSelect }],
          },
        ]}
      />,
    );

    const collapsed = screen.getByRole("listitem", { name: "Fundamentos" });
    const details = collapsed.querySelector("details");
    expect(details).not.toBeNull();
    expect(details!.open).toBe(false);
    const summary = details!.querySelector("summary")!;
    expect(summary.textContent).toContain("Fundamentos");
    expect(summary.textContent).toContain("2/2 concluídas");

    fireEvent.click(summary);
    expect(details!.open).toBe(true);
    const buttons = within(details!).getAllByRole("button");
    expect(buttons).toHaveLength(2);
    expect(buttons.every((b) => b.classList.contains("btn"))).toBe(true);
    fireEvent.click(buttons[0]!);
    expect(onSelect).toHaveBeenCalledTimes(1);

    const flat = screen.getByRole("listitem", { name: "Extras" });
    expect(flat.querySelector("details")).toBeNull();
    expect(within(flat).getByRole("button")).toBeTruthy();
  });

  it("renders locked sections and disabled locked tasks", () => {
    const onLocked = vi.fn();
    const onOpen = vi.fn();
    render(
      <LearnTrack
        sections={[
          {
            id: "cur",
            title: "Atual",
            status: "current",
            tasks: [
              { id: "u1", title: "Desbloqueada", status: "available", onSelect: onOpen },
              { id: "u2", title: "Travada", status: "locked", onSelect: onLocked },
            ],
          },
          {
            id: "fut",
            title: "Futura",
            status: "locked",
            lockedReason: "libera ao fechar a unidade 1",
            tasks: [{ id: "f1", title: "Futura 1", status: "available", onSelect: onLocked }],
          },
        ]}
      />,
    );

    const current = screen.getByRole("listitem", { name: "Atual" });
    const currentBtns = within(current).getAllByRole<HTMLButtonElement>("button");
    expect(currentBtns[0]!.disabled).toBe(false);
    expect(currentBtns[1]!.disabled).toBe(true);

    const locked = screen.getByRole("listitem", { name: "Futura" });
    expect(locked.getAttribute("data-status")).toBe("locked");
    expect(locked.textContent).toContain("libera ao fechar a unidade 1");
    expect(locked.querySelector("details")).toBeNull();
    const lockedBtn = within(locked).getByRole<HTMLButtonElement>("button");
    expect(lockedBtn.disabled).toBe(true);
    fireEvent.click(lockedBtn);
    expect(onLocked).not.toHaveBeenCalled();
  });

  it("highlights current section and triggers task selection", () => {
    const onSelect = vi.fn();
    render(
      <LearnTrack
        ariaLabel="Minha trilha"
        sections={[
          {
            id: "cur",
            title: "Unidade 1",
            progress: "0/2 concluídas",
            status: "current",
            tasks: [
              {
                id: "first",
                title: "Primeira",
                meta: "1/3",
                ctaLabel: "Praticar",
                status: "current",
                onSelect,
              },
              {
                id: "second",
                title: "Segunda",
                meta: "0/3",
                status: "locked",
                onSelect: () => undefined,
              },
            ],
          },
        ]}
      />,
    );

    const region = screen.getByRole("region", { name: "Minha trilha" });
    const band = within(region).getByRole("listitem", { name: "Unidade 1" });
    expect(band.getAttribute("data-status")).toBe("current");
    expect(band.querySelector("details")).toBeNull();
    const primaryBtn = within(band).getByRole("button", { name: "Primeira" });
    expect(primaryBtn.className).toContain("btn-primary");
    expect(primaryBtn.textContent).toBe("Praticar");
    fireEvent.click(primaryBtn);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});
