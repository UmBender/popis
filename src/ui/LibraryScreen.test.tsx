// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { libraryEntries } from "../lib/entries";
import type { LibraryEntry } from "../lib/model";
import { LibraryScreen } from "./LibraryScreen";

const base = libraryEntries.find((e) => e.id === "dsu") as LibraryEntry;

const DSU: LibraryEntry = {
  ...base,
  id: "dsu",
  group: "structures",
  title: "DSU de teste",
  archetype: "structure",
  origin: "popis",
  author: "Autora",
  date: "2026-01-02",
  code: "struct DSU {};",
  when: "Componentes conexas.",
  whenNot: "Arestas removidas.",
  io: "Entrada: n.\nSaída: pai.",
  complexity: { time: "O(alfa)", memory: "O(n)" },
  example: { title: "Unindo", code: "int main() {}", input: "3 1" },
  output: "2\n",
  pitfalls: ["sintoma → causa → cura"],
  verify: "https://judge.example/dsu",
  stress: "structures/dsu.cpp",
};

const BARE: LibraryEntry = {
  id: "bare",
  group: "structures",
  title: "Árvore mínima",
  archetype: "algorithm",
  origin: "popis",
  author: "Autora",
  date: "2026-01-02",
  code: "int bare;",
  when: "Só o obrigatório.",
  complexity: { time: "O(1)", memory: "O(1)" },
  example: { title: "Nada", code: "int main() {}" },
  output: "",
  visuals: [],
  pitfalls: [],
};

const load = () => Promise.resolve([DSU, BARE]);

async function open(hash: string, props: Parameters<typeof LibraryScreen>[0] = {}) {
  history.replaceState(null, "", `/${hash}`);
  render(<LibraryScreen load={load} {...props} />);
  await act(() => Promise.resolve());
}

const click = (el: HTMLElement) => {
  fireEvent.click(el);
};

const search = () => screen.getByRole("searchbox", { name: "Buscar na Biblioteca" });

const article = () => screen.getByRole("article");

beforeEach(() => {
  history.replaceState(null, "", "/#lib");
});

afterEach(() => {
  cleanup();
  // The suite shares one window (`isolate: false`): the next file must open on the home.
  history.replaceState(null, "", "/");
});

describe("T151 AC-1 library navigation", () => {
  it("shows the Biblioteca tab pressed and leaves through the other tabs", async () => {
    const onSelectTab = vi.fn();
    await open("#lib", { onSelectTab });

    const nav = screen.getByRole("navigation", { name: "Referência" });
    expect(
      within(nav)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["C++", "Python", "Biblioteca"]);
    expect(
      within(nav).getByRole("button", { name: "Biblioteca" }).getAttribute("aria-pressed"),
    ).toBe("true");
    click(within(nav).getByRole("button", { name: "Biblioteca" }));
    expect(onSelectTab).not.toHaveBeenCalled();
    click(within(nav).getByRole("button", { name: "C++" }));
    expect(onSelectTab).toHaveBeenCalledWith("ref-cpp");
  });

  it("keeps the search query on non-Escape keys", async () => {
    await open("#lib");
    fireEvent.change(search(), { target: { value: "dsu" } });
    fireEvent.keyDown(search(), { key: "Enter" });
    expect((search() as HTMLInputElement).value).toBe("dsu");
  });

  it("redirects #kactl hashes to the equivalent library entry or cover", async () => {
    await open("#kactl/data-structures/unionfind");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("DSU de teste");

    cleanup();
    await open("#kactl/various/unrolling");
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeDefined();
  });

  it("lists the seven topics, empty ones included", async () => {
    await open("#lib");

    const topics = within(screen.getByRole("list", { name: "Tópicos" })).getAllByRole("link");
    expect(topics.map((a) => a.getAttribute("href"))).toEqual([
      "#lib/infra",
      "#lib/structures",
      "#lib/graphs",
      "#lib/math",
      "#lib/strings",
      "#lib/geometry",
      "#lib/techniques",
    ]);
    expect(topics[1]?.textContent).toContain("2 verbetes");
    click(topics[2] as HTMLElement);
    expect(screen.getByText("Ainda sem verbetes.")).toBeDefined();
  });

  it("opens a topic from the topic list, keeping the address", async () => {
    await open("#lib");

    click(screen.getByRole("link", { name: /Estruturas/ }));
    expect(window.location.hash).toBe("#lib/structures");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Estruturas");
    expect(screen.getByRole("link", { name: "DSU de teste" })).toBeDefined();
  });

  it("opens an entry from the compact list and goes back", async () => {
    await open("#lib/structures");

    expect(screen.getByText("Componentes conexas.")).toBeDefined();
    click(screen.getByRole("link", { name: "DSU de teste" }));
    expect(window.location.hash).toBe("#lib/structures/dsu");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("DSU de teste");

    act(() => {
      history.replaceState(null, "", "/#lib/structures");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Estruturas");
  });

  it("walks the entries of a topic with the pager", async () => {
    await open("#lib/structures/dsu");

    click(screen.getByRole("link", { name: /Árvore mínima/ }));

    expect(window.location.hash).toBe("#lib/structures/bare");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Árvore mínima");
  });

  it("climbs back to the topic and the cover through the breadcrumb", async () => {
    await open("#lib/structures/dsu");
    const path = () => screen.getByRole("navigation", { name: "Caminho" });

    click(within(path()).getByRole("link", { name: "Estruturas" }));
    expect(window.location.hash).toBe("#lib/structures");
    click(within(path()).getByRole("link", { name: "Biblioteca" }));

    expect(window.location.hash).toBe("#lib");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeDefined();
  });

  it("opens the topic when the linked entry does not exist", async () => {
    await open("#lib/structures/nothing");

    expect(screen.queryByRole("article")).toBeNull();
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Estruturas");
  });

  it('focuses the search with "/" and filters ignoring case and accents', async () => {
    await open("#lib");

    fireEvent.keyDown(window, { key: "/" });
    expect(document.activeElement).toBe(search());

    fireEvent.change(search(), { target: { value: "arvore MINIMA" } });
    const results = screen.getByRole("list", { name: "Resultados" });
    expect(
      within(results)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(["Árvore mínima"]);
    expect(screen.getByTestId("lib-count").textContent).toBe("1 verbete");

    fireEvent.change(search(), { target: { value: "zzz" } });
    expect(screen.getByText("Nenhum verbete encontrado.")).toBeDefined();
    fireEvent.keyDown(search(), { key: "Escape" });
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeDefined();
  });
});

describe("T151 AC-2 entry page", () => {
  it("shows every block in the order of the entry standard", async () => {
    await open("#lib/structures/dsu");

    const headings = [...article().querySelectorAll("h2, h3")].map((h) => h.textContent);
    expect(headings[0]).toBe("DSU de teste");
    expect(headings.slice(1).map((t) => t?.replace(/:.*/, ""))).toEqual([
      "Quando usar",
      "Quando não usar",
      "Template",
      "Exemplo",
      "Complexidade",
      "Entrada e saída",
      "Explicação visual",
      "Armadilhas",
      "Testes",
      "Créditos e licença",
    ]);
    const badge = within(article()).getByText("estrutura");
    const first = article().querySelector("h3") as HTMLElement;
    expect(badge.compareDocumentPosition(first) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("keeps the example collapsed, with its input and recorded output", async () => {
    await open("#lib/structures/dsu");

    const example = screen.getByTestId<HTMLDetailsElement>("lib-example");
    expect(example.tagName).toBe("DETAILS");
    expect(example.open).toBe(false);
    expect(screen.getByTestId("lib-example-code").textContent).toBe("int main() {}");
    expect(screen.getByTestId("lib-input").textContent).toBe("3 1");
    expect(screen.getByTestId("lib-output").textContent).toBe("2\n");
  });

  it("copies the template and the example", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await open("#lib/structures/dsu");

    const buttons = within(article()).getAllByRole("button", { name: "copiar", hidden: true });
    expect(buttons).toHaveLength(2);
    for (const button of buttons) click(button);
    await act(() => Promise.resolve());

    expect(writeText.mock.calls).toEqual([["struct DSU {};"], ["int main() {}"]]);
  });

  it("shows complexity, the i/o lines, the tests and the licence", async () => {
    await open("#lib/structures/dsu");

    const complexity = screen.getByTestId("lib-complexity").textContent;
    expect(complexity).toContain("O(alfa)");
    expect(complexity).toContain("O(n)");
    expect(screen.getByTestId("lib-io-text").textContent).toBe("Entrada: n.\nSaída: pai.");
    expect(screen.getByTestId("lib-io-text").className).toContain("ref-io-contract");
    const tests = screen.getByTestId("lib-tests");
    expect(tests.textContent).toContain("src/lib/stress/structures/dsu.cpp");
    expect(within(tests).getByRole("link").getAttribute("href")).toBe("https://judge.example/dsu");
    const credits = screen.getByTestId("lib-credits").textContent;
    for (const part of ["Autora", "2026-01-02", "popis", "MIT"]) expect(credits).toContain(part);
  });

  it("leaves out the blocks an entry has nothing for", async () => {
    await open("#lib/structures/bare");

    const headings = [...article().querySelectorAll("h3")].map((h) => h.textContent);
    expect(headings.map((t) => t.replace(/:.*/, ""))).toEqual([
      "Quando usar",
      "Template",
      "Exemplo",
      "Complexidade",
      "Créditos e licença",
    ]);
    expect(screen.queryByTestId("lib-input")).toBeNull();
  });
});

describe("T151 AC-3 loading on demand", () => {
  it("shows a loading state until the library arrives", async () => {
    let arrive: (entries: readonly LibraryEntry[]) => void = () => undefined;
    const pending = new Promise<readonly LibraryEntry[]>((resolve) => {
      arrive = resolve;
    });
    const slow = vi.fn(() => pending);
    await open("#lib/structures/dsu", { load: slow });

    expect(screen.getByRole("status").textContent).toBe("Carregando a Biblioteca…");
    expect(screen.queryByRole("article")).toBeNull();

    await act(async () => {
      arrive([DSU]);
      await pending;
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByRole("article")).toBeDefined();
    expect(slow).toHaveBeenCalledTimes(1);
  });

  it("says so when the library cannot be loaded", async () => {
    await open("#lib", { load: () => Promise.reject(new Error("offline")) });
    await act(() => Promise.resolve());

    expect(screen.getByRole("alert").textContent).toContain("Não foi possível carregar");
  });

  it("ignores late load resolution or failure after unmount", async () => {
    let resolveLoad: (entries: readonly LibraryEntry[]) => void = () => undefined;
    let rejectLoad: (err: Error) => void = () => undefined;
    const pendingOk = new Promise<readonly LibraryEntry[]>((resolve) => {
      resolveLoad = resolve;
    });
    const pendingFail = new Promise<readonly LibraryEntry[]>((_, reject) => {
      rejectLoad = reject;
    });

    const first = render(<LibraryScreen load={() => pendingOk} />);
    first.unmount();
    await act(async () => {
      resolveLoad([DSU]);
      await pendingOk;
    });

    const second = render(<LibraryScreen load={() => pendingFail} />);
    second.unmount();
    await act(async () => {
      rejectLoad(new Error("late"));
      await pendingFail.catch(() => undefined);
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("T152 AC-2 train typing button", () => {
  it("shows Treinar digitação on an entry page and calls onTrainTyping with its id", async () => {
    const onTrainTyping = vi.fn();
    await open("#lib/structures/dsu", { onTrainTyping });

    const button = within(article()).getByRole("button", { name: "Treinar digitação" });
    click(button);

    expect(onTrainTyping).toHaveBeenCalledWith("dsu");
  });

  it("clicking Treinar digitação without onTrainTyping does nothing", async () => {
    await open("#lib/structures/dsu");

    const button = within(article()).getByRole("button", { name: "Treinar digitação" });
    click(button);

    expect(screen.getByRole("article")).toBeDefined();
  });
});
