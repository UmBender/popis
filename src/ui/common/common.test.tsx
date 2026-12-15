// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Contest } from "../../contests/model";
import { Button } from "./Button";
import { Card } from "./Card";
import { CheckLine } from "./CheckLine";
import { ContestCard } from "./ContestCard";
import { ChoiceCard, Segmented, Switch } from "./Form";
import { Notice } from "./Notice";
import { Table } from "./Table";

describe("T74 AC-2: common components", () => {
  it("Button renders a typed button with btn class and forwards clicks", () => {
    const onClick = vi.fn();
    render(
      <Button className="extra" onClick={onClick} disabled={false}>
        Go
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Go" });
    fireEvent.click(button);

    expect(button.getAttribute("type")).toBe("button");
    expect(button.className.split(" ").sort()).toEqual(["btn", "extra"]);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("Button submit and primary variant set type and class", () => {
    render(
      <Button type="submit" variant="primary">
        Send
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Send" });

    expect(button.getAttribute("type")).toBe("submit");
    expect(button.className.split(" ").sort()).toEqual(["btn", "btn-primary"]);
  });

  it("Button renders rounded pill styling tokens and disabled state", () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" disabled aria-label="Avançar">
        Avançar
      </Button>,
    );
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Avançar" });
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    const css = readFileSync("src/ui/common/Button.css", "utf8");
    expect(css).toMatch(/border-radius:\s*999px/);
    expect(css).toContain("var(--accent)");
    expect(css).toContain("var(--bg)");
    expect(css).toContain(":hover");
    expect(css).toContain(":focus-visible");
    expect(css).toContain(":active");
    expect(css).toContain(":disabled");
  });

  it("Card renders a section with card class and optional heading", () => {
    const { container } = render(
      <>
        <Card title="Stats" className="wide">
          <p>body</p>
        </Card>
        <Card>
          <p>plain</p>
        </Card>
      </>,
    );

    const titled = screen.getByRole("region", { name: "Stats" });
    expect(titled.tagName).toBe("SECTION");
    expect(titled.className.split(" ").sort()).toEqual(["card", "wide"]);
    const heading = within(titled).getByRole("heading", { level: 2, name: "Stats" });
    expect(heading.className).toBe("card-title");
    expect(titled.firstElementChild).toBe(heading);
    expect(within(titled).getByText("body")).toBeTruthy();

    const sections = container.querySelectorAll("section.card");
    expect(sections).toHaveLength(2);
    const plain = sections[1]!;
    expect(plain.className).toBe("card");
    expect(plain.hasAttribute("aria-label")).toBe(false);
    expect(plain.querySelector("h2")).toBeNull();
    expect(plain.textContent).toBe("plain");
  });

  it("Table renders caption, header cells and body rows", () => {
    render(
      <Table
        caption="Scores"
        className="narrow"
        head={["Name", "Points"]}
        rows={[
          ["Ana", 3],
          ["Bia", <b key="b">5</b>],
        ]}
      />,
    );

    const table = screen.getByRole("table", { name: "Scores" });
    expect(table.className.split(" ").sort()).toEqual(["narrow", "table"]);
    const headers = within(table).getAllByRole("columnheader");
    expect(headers.map((h) => h.textContent)).toEqual(["Name", "Points"]);
    expect(headers.every((h) => h.getAttribute("scope") === "col")).toBe(true);
    const body = table.querySelector("tbody")!;
    const rows = Array.from(body.querySelectorAll("tr"));
    expect(rows.map((r) => Array.from(r.querySelectorAll("td")).map((c) => c.textContent))).toEqual(
      [
        ["Ana", "3"],
        ["Bia", "5"],
      ],
    );
    expect(table.querySelector("thead tr")?.children).toHaveLength(2);
  });

  it("Notice renders a status region with tone class", () => {
    render(
      <>
        <Notice>saved</Notice>
        <Notice tone="success" className="mine">
          done
        </Notice>
      </>,
    );

    const [info, success] = screen.getAllByRole("status");
    expect(info!.tagName).toBe("DIV");
    expect(info!.className.split(" ").sort()).toEqual(["notice", "notice-info"]);
    expect(info!.textContent).toBe("saved");
    expect(success!.className.split(" ").sort()).toEqual(["mine", "notice", "notice-success"]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("Notice warning tone uses role alert", () => {
    render(<Notice tone="warning">careful</Notice>);

    const alert = screen.getByRole("alert");

    expect(alert.className.split(" ").sort()).toEqual(["notice", "notice-warning"]);
    expect(alert.textContent).toBe("careful");
    expect(screen.queryByRole("status")).toBeNull();
  });
});

describe("T86 AC-2: ChoiceCard, Switch and Segmented", () => {
  it("ChoiceCard renders title, optional example and toggles via checkbox", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ChoiceCard
        label="Adição"
        example="A + B = C"
        checked={false}
        onChange={onChange}
        testId="op-add"
      />,
    );

    const card = screen.getByTestId("op-add");
    expect(card.tagName).toBe("LABEL");
    expect(card.className).toContain("choice-card");
    expect(container.querySelector(".choice-card-title")?.textContent).toBe("Adição");
    expect(container.querySelector(".choice-card-example")?.textContent).toBe("A + B = C");

    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Adição" });
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(<ChoiceCard label="Adição" checked disabled onChange={onChange} />);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Adição" }).checked).toBe(true);
    expect(screen.getByRole<HTMLInputElement>("checkbox", { name: "Adição" }).disabled).toBe(true);
  });

  it("Switch renders label, detail, hint and accessible checkbox", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Switch
        label="Nível automático"
        detail="· nível 4 de 5"
        hint="Depois de cada rodada o app troca os intervalos."
        checked
        onChange={onChange}
      />,
    );

    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Nível automático" });
    expect(box.checked).toBe(true);
    expect(box.closest("label")?.className).toContain("switch");
    expect(container.textContent).toContain("· nível 4 de 5");
    expect(container.textContent).toContain("Depois de cada rodada o app troca os intervalos.");

    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(false);
  });

  it("Segmented renders a radiogroup of options and notifies on selection", () => {
    const onChange = vi.fn();
    const { container } = render(
      <Segmented
        legend="Duração da rodada"
        ariaLabel="Duração"
        name="duration"
        options={[
          { value: "30", label: "30 s" },
          { value: "120", label: "2 min" },
        ]}
        value="120"
        onChange={onChange}
        hint="Escolha o tempo."
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "Duração" });
    expect(group.className).toContain("seg");
    expect(within(group).getByRole<HTMLInputElement>("radio", { name: "30 s" }).checked).toBe(
      false,
    );
    expect(within(group).getByRole<HTMLInputElement>("radio", { name: "2 min" }).checked).toBe(
      true,
    );
    expect(container.textContent).toContain("Duração da rodada");
    expect(container.textContent).toContain("Escolha o tempo.");

    fireEvent.click(within(group).getByRole("radio", { name: "30 s" }));
    expect(onChange).toHaveBeenCalledWith("30");
  });
});

describe("T89 AC-2 & AC-3: ChoiceCard extensions and ContestCard", () => {
  it("ChoiceCard renders optional site accent and count pill while keeping checkbox accessible", () => {
    const onChange = vi.fn();
    const { container, rerender } = render(
      <ChoiceCard
        label="Codeforces"
        site="codeforces"
        count={3}
        checked={false}
        onChange={onChange}
        testId="site-cf"
      />,
    );

    const card = screen.getByTestId("site-cf");
    expect(card.getAttribute("data-site")).toBe("codeforces");
    expect(container.querySelector(".choice-card-count")?.textContent).toBe("3");
    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Codeforces" });
    expect(box.checked).toBe(false);
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(<ChoiceCard label="CodeChef" site="codechef" count={0} checked onChange={onChange} />);
    expect(container.querySelector(".choice-card-count")?.textContent).toBe("0");

    rerender(<ChoiceCard label="Adição" checked onChange={onChange} />);
    expect(container.querySelector(".choice-card")?.getAttribute("data-site")).toBeNull();
    expect(container.querySelector(".choice-card-count")).toBeNull();

    const css = readFileSync("src/ui/common/Form.css", "utf8");
    expect(css).toContain("--choice-accent");
    expect(css).toContain(".choice-card-count");
  });

  it("ContestCard renders link card without actions and rich card with stretched link and overlaid actions", () => {
    const contest: Contest = {
      site: "atcoder",
      id: "abc486",
      name: "AtCoder Beginner Contest 486",
      url: "https://atcoder.jp/contests/abc486",
      startMs: 1_795_694_400_000,
      durationMs: 6_000_000,
    };

    const { container, rerender } = render(
      <ContestCard
        contest={contest}
        countdown="começa em 2 h"
        when="26/11 14:00"
        testId="home-contest"
      />,
    );

    const linkCard = screen.getByTestId("home-contest");
    expect(linkCard.tagName).toBe("A");
    expect(linkCard.classList.contains("contest-card")).toBe(true);
    expect(linkCard.classList.contains("contest-card-rich")).toBe(false);
    expect(linkCard.getAttribute("data-site")).toBe("atcoder");
    expect(linkCard.getAttribute("href")).toBe("https://atcoder.jp/contests/abc486");
    expect(linkCard.getAttribute("target")).toBe("_blank");
    expect(linkCard.getAttribute("rel")).toBe("noopener noreferrer");
    expect(linkCard.querySelector(".site")?.textContent).toBe("AtCoder");
    expect(linkCard.querySelector(".left")?.textContent).toBe("começa em 2 h");
    expect(linkCard.querySelector(".name")?.textContent).toBe("AtCoder Beginner Contest 486");
    expect(linkCard.querySelector(".name")?.getAttribute("title")).toBe(
      "AtCoder Beginner Contest 486",
    );
    expect(linkCard.querySelector(".when")?.textContent).toBe("26/11 14:00");
    expect(container.querySelector(".contest-card-actions")).toBeNull();

    const onAction = vi.fn();
    rerender(
      <ContestCard
        contest={contest}
        countdown="em andamento"
        when="14:00 · 1 h 40 min"
        wrapName
        testId="agenda-contest"
        actions={
          <button type="button" onClick={onAction}>
            .ics
          </button>
        }
      />,
    );

    const richCard = screen.getByTestId("agenda-contest");
    expect(richCard.tagName).toBe("DIV");
    expect(richCard.classList.contains("contest-card")).toBe(true);
    expect(richCard.classList.contains("contest-card-rich")).toBe(true);
    expect(richCard.getAttribute("data-site")).toBe("atcoder");

    const titleLink = within(richCard).getByRole("link", { name: "AtCoder Beginner Contest 486" });
    expect(titleLink.classList.contains("name")).toBe(true);
    expect(titleLink.getAttribute("href")).toBe("https://atcoder.jp/contests/abc486");
    expect(titleLink.getAttribute("target")).toBe("_blank");
    expect(titleLink.getAttribute("rel")).toBe("noopener noreferrer");

    const actions = richCard.querySelector(".contest-card-actions");
    expect(actions).not.toBeNull();
    fireEvent.click(within(richCard).getByRole("button", { name: ".ics" }));
    expect(onAction).toHaveBeenCalledTimes(1);

    const css = readFileSync("src/ui/common/ContestCard.css", "utf8");
    expect(css).toMatch(/\.contest-card-rich\s+\.name::after/);
    expect(css).toContain("inset: 0");
    expect(css).toContain(".contest-card-actions");
    expect(css).toContain("z-index: 1");
    expect(css).toContain("overflow-wrap: anywhere");
  });
});

describe("T91 AC-3 & AC-4: CheckLine and app.css cleanup", () => {
  it("CheckLine renders flat clickable row with drawn checkbox, forwards change/disabled/ariaLabel and uses only CSS tokens", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <CheckLine
        checked={false}
        onChange={onChange}
        ariaLabel="Item de teste"
        className="extra-row"
      >
        <span>Texto do item</span>
      </CheckLine>,
    );

    const box = screen.getByRole<HTMLInputElement>("checkbox", { name: "Item de teste" });
    expect(box.checked).toBe(false);
    expect(box.disabled).toBe(false);
    expect(box.tabIndex).toBe(0);

    const label = box.closest("label");
    expect(label).not.toBeNull();
    expect(label?.className.split(" ").sort()).toEqual(["check-line", "extra-row"]);
    expect(label?.classList.contains("choice-card")).toBe(false);
    expect(label?.classList.contains("switch")).toBe(false);

    fireEvent.click(screen.getByText("Texto do item"));
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(
      <CheckLine checked disabled onChange={onChange} ariaLabel="Item de teste">
        <span>Texto do item</span>
      </CheckLine>,
    );
    expect(box.checked).toBe(true);
    expect(box.disabled).toBe(true);

    const css = readFileSync("src/ui/common/CheckLine.css", "utf8");
    expect(css).toContain(".check-line");
    expect(css).toContain("appearance: none");
    expect(css).toContain("var(--muted)");
    expect(css).toContain("var(--accent)");
    expect(css).toContain("var(--bg)");
    expect(css).toContain("::after");
    expect(css).toMatch(/content:\s*["'](?:✓|\\2713)["']/);
    expect(css).not.toContain("box-shadow");
    expect(css).not.toMatch(
      /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{3})?(?:[0-9a-fA-F]{2})?\b|\b(?:rgba?|hsla?)\(/,
    );
  });

  it("app.css removes [x] and [ ] checkbox rules and legacy classes", () => {
    const css = readFileSync("src/ui/app.css", "utf8");
    expect(css).not.toContain('"[x]"');
    expect(css).not.toContain('"[ ]"');
    expect(css).not.toContain("label:not(.choice-card, .switch)");
    expect(css).not.toContain(".icpc-ce-toggle");
    expect(css).not.toContain(".compile-group-list");
    expect(css).not.toContain(".vim-kinds");
    expect(css).not.toContain(".vim-kinds-details");
    expect(css).not.toContain(".vim-kind-family");
    expect(css).not.toContain(".guide-check::before");
    expect(css).not.toMatch(/(?:^|[^\w-])\.op(?:\s|,|\{|:|\.)/m);

    const printSection = css.split("@media print")[1] ?? "";
    expect(printSection).toContain('.guide .guide-check > input[type="checkbox"]');
    expect(printSection).toMatch(
      /\.guide\s+\.guide-check\s*>\s*input\[type="checkbox"\](?::checked)?::after[\s\S]*content:\s*none/,
    );
  });
});
