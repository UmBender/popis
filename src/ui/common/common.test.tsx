// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { Card } from "./Card";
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
