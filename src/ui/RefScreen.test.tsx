// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import * as langs from "../ref/langs";
import { entriesOf, sectionsOf } from "../ref/langs";
import type { Entry, Section } from "../ref/model";
import { memoryStore } from "../storage/history";
import { App } from "./App";
import { RefScreen } from "./RefScreen";

// T101 AC-3..AC-8: three-level reference navigation, unified GroupTabs header,
// local search + quick filters, standardized entry blocks and removal of print.

const CPP = entriesOf("cpp");
const CPP_SECTIONS = sectionsOf("cpp");
const scrolled = vi.fn();

beforeEach(() => {
  history.replaceState(null, "", "/");
  scrolled.mockClear();
  Element.prototype.scrollIntoView = scrolled;
});

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "clipboard");
});

const search = () => screen.getByRole("searchbox", { name: "Buscar na referência" });
const entryArticle = (title: string) => screen.getByRole("article", { name: title });
const titleOf = (id: string) => CPP.find((e) => e.id === id)?.title ?? id;
const pathNav = () => screen.getByRole("navigation", { name: "Caminho" });
const go = (hash: string) => {
  act(() => {
    history.replaceState(null, "", `/${hash}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
};

describe("RefScreen header and navigation", () => {
  it("renders unified Referência heading and GroupTabs", () => {
    render(<RefScreen lang="cpp" />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Referência");
    const nav = screen.getByRole("navigation", { name: "Referência" });
    const tabs = within(nav).getAllByRole("button");
    expect(tabs.map((b) => b.textContent)).toEqual(["C++", "Python", "Biblioteca"]);
    expect(within(nav).getByRole("button", { name: "C++" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(within(nav).getByRole("button", { name: "Python" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(
      within(nav).getByRole("button", { name: "Biblioteca" }).getAttribute("aria-pressed"),
    ).toBe("false");
    expect(within(nav).queryByRole("button", { name: "KACTL" })).toBeNull();
    expect(screen.getByTestId("ref-screen").textContent).toContain("gnu++20");

    // No difficulty levels or weights anywhere on the cover.
    const text = screen.getByTestId("ref-screen").textContent ?? "";
    expect(text).not.toMatch(/\bbásico\b|\bintermediário\b|\bavançado\b/i);
  });

  it("cover shows topic cards and opens topic and entry pages with pager", () => {
    render(<RefScreen lang="cpp" />);
    const topicsList = screen.getByRole("list", { name: "Tópicos" });
    const links = within(topicsList).getAllByRole("link");
    expect(links).toHaveLength(CPP_SECTIONS.length);
    expect(links.map((l) => l.getAttribute("href"))).toEqual(
      CPP_SECTIONS.map((s) => `#cpp/${s.id}`),
    );
    expect(screen.getByTestId("ref-count").textContent).toBe(`${String(CPP.length)} verbetes`);

    // Open a topic from the cover.
    fireEvent.click(within(topicsList).getByRole("link", { name: /Contêineres/ }));
    expect(window.location.hash).toBe("#cpp/containers");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Contêineres");
    const nav = pathNav();
    expect(within(nav).getByRole("link", { name: "C++" }).getAttribute("href")).toBe("#cpp");
    expect(nav.textContent).toContain("Contêineres");

    const containers = CPP.filter((e) => e.section === "containers");
    const entryLinks = within(
      screen.getByRole("list", { name: /Verbetes de Contêineres/ }),
    ).getAllByRole("link");
    expect(entryLinks).toHaveLength(containers.length);

    // Open the first entry in Contêineres and verify topic pager.
    const first = containers[0]!;
    const second = containers[1]!;
    fireEvent.click(entryLinks[0]!);
    expect(window.location.hash).toBe(`#cpp/${first.id}`);
    expect(entryArticle(first.title)).toBeTruthy();

    const pager = screen.getByRole("navigation", { name: "Navegação no tópico" });
    expect(within(pager).queryByRole("link", { name: /Anterior/i })).toBeNull();
    const nextLink = within(pager).getByRole("link", { name: new RegExp(second.title) });
    expect(nextLink.getAttribute("href")).toBe(`#cpp/${second.id}`);

    fireEvent.click(nextLink);
    expect(window.location.hash).toBe(`#cpp/${second.id}`);
    expect(entryArticle(second.title)).toBeTruthy();
    const prevLink = within(
      screen.getByRole("navigation", { name: "Navegação no tópico" }),
    ).getByRole("link", { name: new RegExp(first.title) });
    expect(prevLink.getAttribute("href")).toBe(`#cpp/${first.id}`);
  });

  it("topic page renders optional editorial intro and comparison table", () => {
    const withEditorial: readonly Section[] = CPP_SECTIONS.map((s) =>
      s.id === "containers"
        ? {
            ...s,
            summary: "Estruturas da STL.",
            intro: "Escolha pela operação dominante.",
            comparison: {
              caption: "Comparação rápida de contêineres",
              head: ["Contêiner", "Busca"],
              rows: [
                ["vector", "O(1)"],
                ["set", "O(log n)"],
              ],
            },
          }
        : s,
    );
    vi.spyOn(langs, "sectionsOf").mockReturnValue(withEditorial);

    render(<RefScreen lang="cpp" />);
    expect(screen.getByText("Estruturas da STL.")).toBeTruthy();

    go("#cpp/containers");
    expect(screen.getByTestId("ref-topic-intro").textContent).toContain(
      "Escolha pela operação dominante.",
    );
    const table = screen.getByRole("table", { name: "Comparação rápida de contêineres" });
    expect(within(table).getByText("Contêiner")).toBeTruthy();
    expect(within(table).getByText("O(log n)")).toBeTruthy();
  });

  it("hash opens cover, topic or entry and falls back to cover on unknown id", () => {
    history.replaceState(null, "", "/#cpp/lower_bound");
    render(<RefScreen lang="cpp" />);
    expect(entryArticle(titleOf("lower_bound"))).toBeTruthy();

    go("#cpp/algorithms");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Algoritmos");

    go("#cpp/no_such_entry");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
    expect(screen.queryByRole("article")).toBeNull();

    go("#cpp");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("app opens cover, topic and entry hashes and switches tabs", () => {
    history.replaceState(null, "", "/#cpp");
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);
    expect(screen.getByRole("heading", { level: 1, name: "Referência" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();

    go("#cpp/containers");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Contêineres");

    go("#py/bisect_left");
    expect(screen.getByRole("navigation", { name: "Referência" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Python" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(entryArticle("bisect_left")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "C++" }));
    expect(screen.getByRole("button", { name: "C++" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });
});

describe("RefScreen search and quick filters", () => {
  it("typing and quick filters filter entries by topic, tag, version and WF badge", () => {
    render(<RefScreen lang="cpp" />);

    fireEvent.change(search(), { target: { value: "priority" } });
    const results = screen.getByRole("list", { name: "Resultados" });
    const resultLinks = within(results).getAllByRole("link");
    expect(resultLinks.length).toBeLessThan(CPP.length);
    expect(resultLinks[0]?.textContent).toBe(titleOf("priority_queue"));
    expect(screen.getByTestId("ref-count").textContent).toBe(
      `${String(resultLinks.length)} verbetes`,
    );

    fireEvent.change(search(), { target: { value: "zzzzqqq" } });
    expect(screen.getByText("Nenhum verbete encontrado.")).toBeTruthy();
    expect(screen.getByTestId("ref-count").textContent).toBe("0 verbetes");

    fireEvent.keyDown(search(), { key: "Escape" });
    expect((search() as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();

    // Filter by topic, version and WF badge.
    const topicSelect = screen.getByRole("combobox", { name: "Filtrar por tópico" });
    fireEvent.change(topicSelect, { target: { value: "algorithms" } });
    const algoEntries = CPP.filter((e) => e.section === "algorithms");
    expect(screen.getByTestId("ref-count").textContent).toBe(
      `${String(algoEntries.length)} verbetes`,
    );

    const versionSelect = screen.getByRole("combobox", { name: "Versão mínima" });
    fireEvent.change(versionSelect, { target: { value: "C++20" } });
    const algo20 = algoEntries.filter((e) => e.since === "C++20");
    expect(screen.getByTestId("ref-count").textContent).toBe(
      `${String(algo20.length)} ${algo20.length === 1 ? "verbete" : "verbetes"}`,
    );

    // Clear and filter by tag + WF badge.
    fireEvent.change(topicSelect, { target: { value: "" } });
    fireEvent.change(versionSelect, { target: { value: "" } });
    const wfBtn = screen.getByRole("button", { name: "não existe na WF" });
    fireEvent.click(wfBtn);
    expect(wfBtn.getAttribute("aria-pressed")).toBe("true");
    const wfCount = CPP.filter((e) => e.judge === true).length;
    expect(screen.getByTestId("ref-count").textContent).toBe(
      `${String(wfCount)} ${wfCount === 1 ? "verbete" : "verbetes"}`,
    );

    const tagSelect = screen.getByRole("combobox", { name: "Filtrar por tag" });
    fireEvent.change(tagSelect, { target: { value: "ranges" } });
    const rangesWf = CPP.filter((e) => e.judge === true && e.tags.includes("ranges"));
    expect(screen.getByTestId("ref-count").textContent).toBe(
      `${String(rangesWf.length)} ${rangesWf.length === 1 ? "verbete" : "verbetes"}`,
    );
  });

  it("/ focuses search", () => {
    render(<RefScreen lang="cpp" />);
    expect(document.activeElement).not.toBe(search());
    fireEvent.keyDown(window, { key: "/", ctrlKey: true });
    expect(document.activeElement).not.toBe(search());
    const pressed = fireEvent.keyDown(document.body, { key: "/" });
    expect(pressed).toBe(false);
    expect(document.activeElement).toBe(search());
    expect(fireEvent.keyDown(search(), { key: "/" })).toBe(true);
  });

  it("Escape clears the search", () => {
    render(<RefScreen lang="cpp" />);
    fireEvent.change(search(), { target: { value: "sort" } });
    fireEvent.keyDown(search(), { key: "a" });
    expect((search() as HTMLInputElement).value).toBe("sort");
    fireEvent.keyDown(search(), { key: "Escape" });
    expect((search() as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });
});

describe("RefScreen entry page and standardized blocks", () => {
  it("entry page shows standardized blocks, copy on quick and full examples, and per-example annotations", async () => {
    const annotatedEntries: readonly Entry[] = CPP.map((e) =>
      e.id === "vector"
        ? {
            ...e,
            examples: e.examples.map((ex, idx) =>
              idx === 0
                ? {
                    ...ex,
                    explain: "Explicação própria deste exemplo.",
                    annotations: [{ code: "v.reserve(n);", note: "Pré-aloca sem alterar size()." }],
                  }
                : ex,
            ),
          }
        : e,
    );
    vi.spyOn(langs, "entriesOf").mockReturnValue(annotatedEntries);
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });

    const vector = annotatedEntries.find((e) => e.id === "vector")!;
    history.replaceState(null, "", "/#cpp/vector");
    render(<RefScreen lang="cpp" />);

    const card = entryArticle(vector.title);
    expect(within(card).getByRole("heading", { name: "Quando usar" })).toBeTruthy();
    expect(within(card).getByRole("heading", { name: "Como utilizar" })).toBeTruthy();
    expect(within(card).getByRole("heading", { name: "Complexidade" })).toBeTruthy();
    expect(within(card).getByRole("heading", { name: "Exemplos completos" })).toBeTruthy();
    expect(within(card).getByRole("heading", { name: "Armadilhas" })).toBeTruthy();

    expect(within(card).getByTestId("ref-when").textContent).toBe(vector.when);
    expect(within(card).getByTestId("ref-signature").textContent).toBe(vector.signature);
    expect(within(card).getByTestId("ref-example").textContent).toBe(vector.example);
    expect(within(card).getByTestId("ref-output").textContent).toBe(vector.output);
    expect(within(card).getByRole("table", { name: "Complexidade" })).toBeTruthy();
    expect(within(card).getByTestId("ref-explain").textContent).toBe(vector.explain);

    // Quick example and full example both have copy buttons.
    const copyButtons = within(card).getAllByRole("button", { name: "copiar" });
    expect(copyButtons.length).toBeGreaterThanOrEqual(2);

    await act(async () => {
      fireEvent.click(copyButtons[0]!);
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(vector.example);

    const firstFull = within(card).getAllByTestId("ref-full-example")[0]!;
    expect(within(firstFull).getByTestId("ref-full-title").textContent).toBe(
      vector.examples[0]!.title,
    );
    expect(within(firstFull).getByTestId("ref-full-explain").textContent).toBe(
      "Explicação própria deste exemplo.",
    );
    expect(within(firstFull).getByTestId("ref-full-annotations").textContent).toContain(
      "Pré-aloca sem alterar size().",
    );

    await act(async () => {
      fireEvent.click(within(firstFull).getByRole("button", { name: "copiar" }));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(vector.examples[0]!.code);
  });

  it("copy without a clipboard does nothing", () => {
    history.replaceState(null, "", "/#cpp/sort");
    render(<RefScreen lang="cpp" />);
    const sort = entryArticle(titleOf("sort"));
    const btn = within(sort).getAllByRole("button", { name: "copiar" })[0]!;
    fireEvent.click(btn);
    expect(within(sort).queryByRole("button", { name: "copiado" })).toBeNull();
  });

  it("pair link shows target language and navigates across references", () => {
    const py = entriesOf("py");
    const pyTitle = (id: string) => py.find((e) => e.id === id)?.title ?? id;

    history.replaceState(null, "", "/#py/heapq_max_tuples");
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);
    expect(screen.getByRole("button", { name: "Python" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    const pyHeap = entryArticle(pyTitle("heapq_max_tuples"));
    const toCpp = within(pyHeap).getByRole("link", { name: "em C++" });
    expect(toCpp.getAttribute("href")).toBe("#cpp/priority_queue");

    fireEvent.change(search(), { target: { value: "heap" } });
    go("#cpp/priority_queue");
    expect(screen.getByRole("button", { name: "C++" }).getAttribute("aria-pressed")).toBe("true");
    expect((search() as HTMLInputElement).value).toBe("");
    const cppPq = entryArticle(titleOf("priority_queue"));
    const toPy = within(cppPq).getByRole("link", { name: "em Python" });
    expect(toPy.getAttribute("href")).toBe("#py/heapq_max_tuples");
  });
});

describe("RefScreen T101 AC-8: print removal", () => {
  it("reference screen has no print button and app.css has no ref print rules", () => {
    render(<RefScreen lang="cpp" />);
    expect(screen.queryByRole("button", { name: "imprimir" })).toBeNull();

    const css = readFileSync("src/ui/app.css", "utf8");
    const printBlocks = [...css.matchAll(/@media print\s*\{([\s\S]*?)\n\}/g)].map(
      (m) => m[1] ?? "",
    );
    expect(printBlocks.length).toBeGreaterThan(0);
    for (const block of printBlocks) {
      expect(block).not.toMatch(/\.ref\b|\.ref-/);
    }
    expect(printBlocks.join("\n")).toContain(".guide");
  });
});

describe("RefScreen T101 coverage and edge navigation", () => {
  it("breadcrumbs return from entry to topic and cover, and prev pager opens previous entry", () => {
    const containers = CPP.filter((e) => e.section === "containers");
    const first = containers[0]!;
    const second = containers[1]!;

    history.replaceState(null, "", `/#cpp/${second.id}`);
    render(<RefScreen lang="cpp" />);

    const pager = screen.getByRole("navigation", { name: "Navegação no tópico" });
    fireEvent.click(within(pager).getByRole("link", { name: new RegExp(first.title) }));
    expect(window.location.hash).toBe(`#cpp/${first.id}`);
    expect(entryArticle(first.title)).toBeTruthy();

    fireEvent.click(within(pathNav()).getByRole("link", { name: "Contêineres" }));
    expect(window.location.hash).toBe("#cpp/containers");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Contêineres");

    fireEvent.click(within(pathNav()).getByRole("link", { name: "C++" }));
    expect(window.location.hash).toBe("#cpp");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();

    go(`#cpp/${first.id}`);
    fireEvent.click(within(pathNav()).getByRole("link", { name: "C++" }));
    expect(window.location.hash).toBe("#cpp");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("clicking a search result opens the entry, scrolled navigation scrolls top, and foreign hash is ignored", () => {
    render(<RefScreen lang="cpp" />);
    vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: -100 } as DOMRect);

    fireEvent.change(search(), { target: { value: "lower_bound" } });
    fireEvent.click(
      within(screen.getByRole("list", { name: "Resultados" })).getByRole("link", {
        name: titleOf("lower_bound"),
      }),
    );
    expect(window.location.hash).toBe("#cpp/lower_bound");
    expect(entryArticle(titleOf("lower_bound"))).toBeTruthy();
    expect((search() as HTMLInputElement).value).toBe("");
    expect(scrolled).toHaveBeenCalledWith({ block: "start" });

    go("#py/bisect_left");
    expect(entryArticle(titleOf("lower_bound"))).toBeTruthy();
  });

  it("GroupTabs ignores active tab click and notifies tab switch", () => {
    const onSelectTab = vi.fn();
    render(<RefScreen lang="cpp" onSelectTab={onSelectTab} />);
    fireEvent.click(screen.getByRole("button", { name: "C++" }));
    expect(onSelectTab).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Python" }));
    expect(onSelectTab).toHaveBeenCalledWith("ref-py");
  });

  it("renders quick/full inputs, judge badge without pair, and topic badges in io", () => {
    history.replaceState(null, "", "/#cpp/io");
    render(<RefScreen lang="cpp" />);
    const ioList = screen.getByRole("list", { name: /Verbetes de/ });
    expect(ioList.textContent).toContain("C++23");
    expect(ioList.textContent).toContain("não existe na WF");

    go("#cpp/sync_with_stdio");
    const sync = entryArticle(titleOf("sync_with_stdio"));
    expect(within(sync).getByTestId("ref-input").textContent).toBe("2 3\n");
    expect(within(sync).getByTestId("ref-full-input").textContent).toContain("1000000000");
    expect(within(sync).queryByRole("heading", { name: "Complexidade" })).toBeNull();

    go("#cpp/print");
    const printCard = entryArticle(titleOf("print"));
    expect(within(printCard).getByText("C++23")).toBeTruthy();
    expect(within(printCard).getByText("não existe na WF")).toBeTruthy();
    expect(within(printCard).queryByRole("link", { name: /em Python/ })).toBeNull();

    fireEvent.change(search(), { target: { value: "print" } });
    const searchList = screen.getByRole("list", { name: "Resultados" });
    expect(searchList.textContent).toContain("não existe na WF");
  });

  it("renders Explicação visual section only when entry has visuals", () => {
    const withVisuals: readonly Entry[] = CPP.map((e) => {
      if (e.id === "vector") {
        return {
          ...e,
          visuals: [
            {
              kind: "diagram",
              title: "size vs capacity",
              diagram: {
                type: "memory",
                cells: [
                  { value: "2", state: "used" },
                  { value: "livre", state: "free" },
                ],
                ranges: [{ from: 0, to: 1, label: "size() = 1", tone: "correct" }],
              },
            },
          ],
        };
      }
      if (e.id === "sort") return { ...e, visuals: [] };
      if (e.id === "lower_bound") return { ...e, visuals: undefined };
      return e;
    });
    vi.spyOn(langs, "entriesOf").mockReturnValue(withVisuals);

    history.replaceState(null, "", "/#cpp/vector");
    render(<RefScreen lang="cpp" />);

    const vectorCard = entryArticle(titleOf("vector"));
    const visualsSection = within(vectorCard).getByTestId("ref-visuals");
    expect(
      within(visualsSection).getByRole("heading", { level: 3, name: "Explicação visual" }),
    ).toBeTruthy();
    expect(within(visualsSection).getByRole("img")).toBeTruthy();

    const headings = within(vectorCard)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(headings.indexOf("Complexidade")).toBeLessThan(headings.indexOf("Explicação visual"));
    expect(headings.indexOf("Explicação visual")).toBeLessThan(
      headings.indexOf("Exemplos completos"),
    );

    // Entry with empty visuals or without visuals hides the section.
    go("#cpp/sort");
    const sortCard = entryArticle(titleOf("sort"));
    expect(within(sortCard).queryByTestId("ref-visuals")).toBeNull();
    expect(within(sortCard).queryByRole("heading", { name: "Explicação visual" })).toBeNull();

    go("#cpp/lower_bound");
    const lbCard = entryArticle(titleOf("lower_bound"));
    expect(within(lbCard).queryByTestId("ref-visuals")).toBeNull();
  });
});

// T142 AC-2: "Quando não usar" after "Quando usar", and "Entrada e saída" after
// "Complexidade" and before the visuals; entries without the fields show neither.
describe("RefScreen heuristic pilot blocks", () => {
  const before = (a: Element, b: Element) =>
    (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  it("T142 AC-2 entry with whenNot and io shows both blocks in heuristic order", () => {
    const clz = CPP.find((e) => e.id === "clz")!;
    history.replaceState(null, "", "/#cpp/clz");
    render(<RefScreen lang="cpp" />);

    const card = entryArticle(clz.title);
    const whenNot = within(card).getByTestId("ref-when-not");
    const io = within(card).getByTestId("ref-io-contract");
    expect(whenNot.textContent).toBe(clz.whenNot);
    expect(io.textContent).toBe(clz.io);
    expect(within(card).getByRole("heading", { name: "Quando não usar" })).toBeTruthy();
    expect(within(card).getByRole("heading", { name: "Entrada e saída" })).toBeTruthy();

    const when = within(card).getByTestId("ref-when");
    const complexity = within(card).getByTestId("ref-complexity");
    const visuals = within(card).getByTestId("ref-visuals");
    expect(before(when, whenNot)).toBe(true);
    expect(before(whenNot, within(card).getByTestId("ref-signature"))).toBe(true);
    expect(before(complexity, io)).toBe(true);
    expect(before(io, visuals)).toBe(true);
    expect(io.className).toContain("ref-io-contract");
  });

  it("T142 AC-2 entry without whenNot and io shows neither block", () => {
    history.replaceState(null, "", "/#cpp/lower_bound");
    render(<RefScreen lang="cpp" />);

    const card = entryArticle(titleOf("lower_bound"));
    expect(within(card).queryByTestId("ref-when-not")).toBeNull();
    expect(within(card).queryByTestId("ref-io-contract")).toBeNull();
    expect(within(card).queryByRole("heading", { name: "Quando não usar" })).toBeNull();
    expect(within(card).queryByRole("heading", { name: "Entrada e saída" })).toBeNull();
  });
});
