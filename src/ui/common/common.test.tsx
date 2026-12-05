// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { Card } from "./Card";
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
