// @vitest-environment jsdom
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { VisualBlock } from "../../ref/visual";
import { VisualBlocksSection } from "./VisualBlocks";

// T102 AC-3, AC-4, AC-5: declarative visual explanation renderers for annotated code,
// step-by-step state tables and accessible Kanagawa-themed SVG diagrams.

describe("VisualBlocksSection", () => {
  it("hides section when visuals is undefined or empty", () => {
    const { container, rerender } = render(
      <VisualBlocksSection visuals={undefined} defaultLang="cpp" testId="ref-visuals" />,
    );
    expect(container.firstChild).toBeNull();
    expect(screen.queryByTestId("ref-visuals")).toBeNull();

    rerender(<VisualBlocksSection visuals={[]} defaultLang="cpp" testId="ref-visuals" />);
    expect(container.firstChild).toBeNull();
  });

  it("renders annotated code with syntax highlight and plain output rows", () => {
    const visuals: readonly VisualBlock[] = [
      {
        kind: "annotated",
        title: "Código anotado: insert e saída",
        caption: "Desloca elementos e imprime o novo estado.",
        rows: [
          { code: "int x = 42;", note: "Declara inteiro com destaque de sintaxe." },
          {
            code: "saída: 42 9",
            note: "Linha de saída sem destaque de sintaxe.",
            kind: "output",
          },
        ],
      },
      {
        kind: "annotated",
        title: "Sem destaque quando lang é null",
        lang: null,
        rows: [{ code: "int y = 7;", note: "Permanece em texto simples." }],
      },
    ];

    render(<VisualBlocksSection visuals={visuals} defaultLang="cpp" testId="ref-visuals" />);

    const section = screen.getByTestId("ref-visuals");
    expect(
      within(section).getByRole("heading", { level: 3, name: "Explicação visual" }),
    ).toBeTruthy();

    const blocks = section.querySelectorAll('[data-visual="annotated"]');
    expect(blocks).toHaveLength(2);

    const firstBlock = blocks[0]!;
    expect(firstBlock.querySelector(".visual-caption")?.textContent).toBe(
      "Desloca elementos e imprime o novo estado.",
    );

    const rows = firstBlock.querySelectorAll(".annotated-row");
    expect(rows).toHaveLength(2);
    // Code row has syntax highlight spans (.syn-*).
    expect(rows[0]!.querySelector("code .syn-type")?.textContent).toBe("int");
    expect(rows[0]!.querySelector("code .syn-number")?.textContent).toBe("42");
    expect(rows[0]!.textContent).toContain("Declara inteiro com destaque de sintaxe.");

    // Output row renders plain text without .syn-* spans.
    expect(rows[1]!.querySelector("code")?.textContent).toBe("saída: 42 9");
    expect(rows[1]!.querySelector("code [class^='syn-']")).toBeNull();
    expect(rows[1]!.textContent).toContain("Linha de saída sem destaque de sintaxe.");

    // Explicit lang: null disables syntax highlight even when defaultLang="cpp".
    const secondRow = blocks[1]!.querySelector(".annotated-row")!;
    expect(secondRow.querySelector("code")?.textContent).toBe("int y = 7;");
    expect(secondRow.querySelector("code [class^='syn-']")).toBeNull();
  });

  it("renders step-by-step state table with code and toned cells", () => {
    const visuals: readonly VisualBlock[] = [
      {
        kind: "steps",
        title: "Passo a passo: sort + unique",
        caption: "Evolução do vetor",
        columns: ["Passo", "Estado", "Efeito"],
        rows: [
          {
            cells: [
              "Entrada",
              { text: "[5, 2, 5]", code: true },
              { text: "3 elementos", tone: "muted" },
            ],
          },
          {
            cells: [
              { text: "unique(...)", code: true, tone: "accent" },
              { text: "[2, 5 | ?]", code: true, tone: "warning" },
              { text: "Retorna fim válido", tone: "correct" },
            ],
          },
          {
            cells: ["Erro comum", { text: "esquecer erase", tone: "wrong" }, "Sobra lixo"],
          },
        ],
      },
    ];

    render(<VisualBlocksSection visuals={visuals} defaultLang="cpp" testId="ref-visuals" />);

    const section = screen.getByTestId("ref-visuals");
    const block = section.querySelector('[data-visual="steps"]');
    expect(block).not.toBeNull();

    const table = within(block as HTMLElement).getByRole("table");
    const headers = within(table)
      .getAllByRole("columnheader")
      .map((th) => th.textContent);
    expect(headers).toEqual(["Passo", "Estado", "Efeito"]);

    const bodyRows = table.querySelectorAll("tbody tr");
    expect(bodyRows).toHaveLength(3);

    // Code cells wrap text in <code>.
    expect(bodyRows[0]!.querySelector("td:nth-child(2) code")?.textContent).toBe("[5, 2, 5]");
    expect(bodyRows[0]!.querySelector("td:nth-child(1) code")).toBeNull();

    // Toned cells expose data-tone for styling and inspection.
    expect(bodyRows[0]!.querySelector("td:nth-child(3)")?.getAttribute("data-tone")).toBe("muted");
    expect(bodyRows[1]!.querySelector("td:nth-child(1)")?.getAttribute("data-tone")).toBe("accent");
    expect(bodyRows[1]!.querySelector("td:nth-child(2)")?.getAttribute("data-tone")).toBe(
      "warning",
    );
    expect(bodyRows[1]!.querySelector("td:nth-child(3)")?.getAttribute("data-tone")).toBe(
      "correct",
    );
    expect(bodyRows[2]!.querySelector("td:nth-child(2)")?.getAttribute("data-tone")).toBe("wrong");
  });

  it("renders accessible SVG diagram with title, primitives and arrowheads", () => {
    const visuals: readonly VisualBlock[] = [
      {
        kind: "diagram",
        title: "Memória contígua",
        caption: "Capacidade dobra ao encher.",
        diagram: {
          type: "memory",
          cells: [
            { value: "2", state: "used" },
            { value: "livre", state: "free" },
          ],
          ranges: [{ from: 0, to: 1, label: "size() = 1", tone: "correct" }],
          markers: [{ index: 1, label: "end()", tone: "accent" }],
        },
      },
      {
        kind: "diagram",
        title: "Árvore binária",
        diagram: {
          type: "tree",
          nodes: [
            { id: "r", label: "9", tone: "accent", note: "raiz" },
            { id: "l", label: "5", parent: "r", side: "left", tone: "correct" },
          ],
          edges: [{ from: "r", to: "l", label: "esq", dashed: true, tone: "warning" }],
        },
      },
    ];

    render(<VisualBlocksSection visuals={visuals} defaultLang="cpp" testId="ref-visuals" />);

    const section = screen.getByTestId("ref-visuals");
    const svgs = within(section).getAllByRole("img");
    expect(svgs).toHaveLength(2);

    const memSvg = svgs[0]!;
    expect(memSvg.getAttribute("viewBox")).toMatch(/^0 0 \d+ \d+$/);
    expect(memSvg.getAttribute("aria-label")?.trim().length).toBeGreaterThan(0);
    expect(memSvg.querySelector("title")?.textContent?.trim().length).toBeGreaterThan(0);
    expect(memSvg.querySelectorAll("rect").length).toBe(2);
    expect(memSvg.querySelectorAll("text").length).toBeGreaterThan(0);
    const arrowLine = memSvg.querySelector("line[marker-end]");
    expect(arrowLine).not.toBeNull();
    const markerId = arrowLine!.getAttribute("marker-end")?.match(/^url\(#(.+)\)$/)?.[1];
    expect(markerId).toBeDefined();
    expect(memSvg.querySelector(`marker[id="${markerId!}"]`)).not.toBeNull();

    const treeSvg = svgs[1]!;
    expect(treeSvg.querySelector("title")?.textContent?.trim().length).toBeGreaterThan(0);
    expect(treeSvg.querySelectorAll("circle").length).toBe(2);
    expect(treeSvg.querySelectorAll("line").length).toBeGreaterThanOrEqual(2);
    expect(treeSvg.querySelectorAll("text").length).toBeGreaterThanOrEqual(2);
  });
});

describe("T147 AC-3 graph diagram", () => {
  it("T147 AC-3 graph diagram renders nodes, edge labels and arrows only on directed edges", () => {
    const visuals: readonly VisualBlock[] = [
      {
        kind: "diagram",
        title: "Grafo com pesos",
        diagram: {
          type: "graph",
          nodes: [
            { id: "a", label: "a", x: 0, y: 0 },
            { id: "b", label: "b", x: 2, y: 0 },
            { id: "c", label: "c", x: 1, y: 1 },
          ],
          edges: [
            { from: "a", to: "b", directed: true, label: "4" },
            { from: "b", to: "c", label: "9" },
          ],
        },
      },
    ];

    render(<VisualBlocksSection visuals={visuals} defaultLang="cpp" testId="ref-graph" />);

    const svg = within(screen.getByTestId("ref-graph")).getByRole("img");
    expect(svg.querySelector("title")?.textContent).toBe("Grafo com pesos");
    expect(svg.querySelectorAll("circle")).toHaveLength(3);
    expect(svg.querySelectorAll("line")).toHaveLength(2);
    expect(svg.querySelectorAll("line[marker-end]")).toHaveLength(1);
    expect(svg.textContent).toContain("4");
    expect(svg.textContent).toContain("9");
  });
});
