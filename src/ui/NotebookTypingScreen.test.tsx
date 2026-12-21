// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { libraryEntries } from "../lib/entries";
import type { LibraryEntry, LibraryGroup } from "../lib/model";
import { loadEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import {
  appendNotebookResult,
  loadNotebookResults,
  type NotebookResult,
} from "../storage/notebook";
import { typeableLength } from "../typing/engine";
import { notebookParts } from "../typing/notebook/normalize";
import { libraryTemplates, pickSlowest, slowestIds } from "../typing/notebook/plan";
import { seconds } from "./format";
import { NotebookTypingScreen } from "./NotebookTypingScreen";

// T48 AC-3/AC-5 & T152 AC-1/AC-2: the Notebook typing screen, backed by library entries.

const SEED = 5;
const STEP_MS = 400;

const base = libraryEntries.find((e) => e.id === "dsu") as LibraryEntry;

function entry(
  id: string,
  group: LibraryGroup,
  code: string,
  extra: Partial<LibraryEntry> = {},
): LibraryEntry {
  return {
    ...base,
    id,
    group,
    title: id,
    when: "",
    code,
    ...extra,
  };
}

/** A top-level function of `n` lines whose body is tab-indented. */
function fn(name: string, n: number): string {
  const body = Array.from({ length: n - 2 }, (_, i) => `\tx += ${String(i)};`);
  return [`void ${name}() {`, ...body, "}"].join("\n");
}

const CONTEST_TEMPLATE = entry(
  "contest-template",
  "infra",
  "#include <bits/stdc++.h>\nint main() {\n\treturn 0;\n}",
  { title: "Template de contest", archetype: "infra" },
);
const FILE_HASH = entry("file-hash", "infra", "uint32_t h = 0;\nreturn h;", {
  title: "Hash de arquivo",
  archetype: "infra",
});
const FENWICK = entry(
  "fenwick-tree",
  "structures",
  "struct BIT {\n\tint n;\n\n\tvoid add(int i) {\n\t\tn += i;\n\t}\n};",
  {
    title: "Árvore de Fenwick",
    when: "Soma em prefixo.",
  },
);
const LONG = entry("long-tree", "structures", `${fn("a", 40)}\n\n${fn("b", 40)}`, {
  title: "Long Tree",
});
const MODPOW = entry("modpow", "math", "ll pw(ll a) {\n\treturn a;\n}", {
  title: "Potência módulo mod",
});

const ENTRIES: readonly LibraryEntry[] = [CONTEST_TEMPLATE, FILE_HASH, FENWICK, LONG, MODPOW];

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function setup(
  store: KeyValueStore = memoryStore(),
  entries: readonly LibraryEntry[] = ENTRIES,
  extraProps: Partial<Parameters<typeof NotebookTypingScreen>[0]> = {},
) {
  const onRunning = vi.fn();
  const onSelectTab = vi.fn();
  render(
    <NotebookTypingScreen
      clock={clock}
      store={store}
      newSeed={() => SEED}
      load={() => Promise.resolve(entries)}
      onBack={vi.fn()}
      onRunning={onRunning}
      onProgress={vi.fn()}
      onSelectTab={onSelectTab}
      {...extraProps}
    />,
  );
  await act(() => Promise.resolve());
  return { store, onRunning, onSelectTab };
}

function listIds(): string[] {
  return [
    ...screen.getByTestId("notebook-list").querySelectorAll<HTMLElement>("[data-template-id]"),
  ].map((e) => e.dataset["templateId"] ?? "");
}

function openTemplate(id: string) {
  const item = screen.getByTestId("notebook-list").querySelector(`[data-template-id="${id}"]`);
  fireEvent.click(item as HTMLElement);
}

function box(): HTMLTextAreaElement {
  return screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Código digitado" });
}

function shown(): HTMLElement {
  return screen.getByTestId("notebook-code");
}

/** Types one part line by line (auto-indent does the indentation), `STEP_MS` between keys. */
function typePart(part: string, mistakeOnLine: number | null = null) {
  let first = true;
  const key = (press: () => void) => {
    if (!first) clock.advance(STEP_MS);
    first = false;
    press();
  };
  const lines = part.split("\n");
  lines.forEach((line, i) => {
    if (i === mistakeOnLine) {
      key(() => fireEvent.change(box(), { target: { value: "~" } }));
      key(() => fireEvent.keyDown(box(), { key: "Backspace" }));
    }
    for (const ch of line.trimStart()) {
      key(() => fireEvent.change(box(), { target: { value: ch } }));
    }
    if (i < lines.length - 1) key(() => fireEvent.keyDown(box(), { key: "Enter" }));
  });
}

/** The time `typePart` takes, in ms, for a part typed without mistakes. */
function partMs(part: string): number {
  return (typeableLength(part) - 1) * STEP_MS;
}

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

function saved(over: Partial<NotebookResult>): NotebookResult {
  return {
    version: 1,
    templateId: "a",
    cpm: 100,
    accuracy: 1,
    errors: 0,
    timeMs: 10_000,
    finishedAt: 1,
    ...over,
  };
}

describe("notebook typing screen: choosing", () => {
  it("lists all library entries without Core/Extended filter", async () => {
    await setup();
    expect(screen.queryByRole("radio", { name: "Core" })).toBeNull();
    expect(screen.queryByRole("radio", { name: "Extended" })).toBeNull();
    expect(listIds()).toEqual([
      "contest-template",
      "file-hash",
      "fenwick-tree",
      "long-tree",
      "modpow",
    ]);
  });

  it("category and search filter the template list", async () => {
    await setup();
    fireEvent.change(screen.getByRole("combobox", { name: "Categoria" }), {
      target: { value: "math" },
    });
    expect(listIds()).toEqual(["modpow"]);
    fireEvent.change(screen.getByRole("combobox", { name: "Categoria" }), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByRole("searchbox", { name: "Buscar template" }), {
      target: { value: "arvore fenwick" },
    });
    expect(listIds()).toEqual(["fenwick-tree"]);
  });

  it("the list shows titles and summaries from the library entries", async () => {
    await setup();
    const item = screen
      .getByTestId("notebook-list")
      .querySelector<HTMLElement>('[data-template-id="fenwick-tree"]');
    expect(item?.textContent).toContain("Árvore de Fenwick");
    expect(item?.textContent).toContain("Soma em prefixo.");
  });

  it("lead describes the own library with MIT licence and no gempro credit link", async () => {
    await setup();
    expect(screen.queryByTestId("notebook-credit")).toBeNull();
    expect(document.querySelector(".typing-lead")?.textContent).toBe(
      "Templates da biblioteca própria em C++, licença MIT.",
    );
  });

  it("shows a loading state until the library arrives and an alert on failure", async () => {
    let arrive: (entries: readonly LibraryEntry[]) => void = () => undefined;
    const pending = new Promise<readonly LibraryEntry[]>((resolve) => {
      arrive = resolve;
    });
    render(
      <NotebookTypingScreen
        clock={clock}
        store={memoryStore()}
        newSeed={() => SEED}
        load={() => pending}
        onBack={vi.fn()}
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("Carregando a Biblioteca…");

    await act(async () => {
      arrive(ENTRIES);
      await pending;
    });
    expect(screen.queryByRole("status")).toBeNull();
    expect(listIds()).toHaveLength(5);

    cleanup();
    render(
      <NotebookTypingScreen
        clock={clock}
        store={memoryStore()}
        newSeed={() => SEED}
        load={() => Promise.reject(new Error("offline"))}
        onBack={vi.fn()}
      />,
    );
    await act(() => Promise.resolve());
    expect(screen.getByRole("alert").textContent).toContain("Não foi possível carregar");
  });
});

function groups(): HTMLDetailsElement[] {
  return [
    ...screen
      .getByTestId("notebook-list")
      .querySelectorAll<HTMLDetailsElement>("details.notebook-group"),
  ];
}

function groupSummary(details: HTMLDetailsElement): HTMLElement {
  const summary = details.querySelector<HTMLElement>("summary");
  expect(summary).not.toBeNull();
  return summary as HTMLElement;
}

describe("notebook typing screen: category accordion (T133)", () => {
  it("groups templates by category in collapsed details with counts when unfiltered", async () => {
    await setup();
    const all = groups();
    expect(all.map((g) => g.dataset["category"])).toEqual(["infra", "structures", "math"]);
    expect(all.map((g) => g.open)).toEqual([false, false, false]);
    expect(all.map((g) => groupSummary(g).textContent)).toEqual([
      "Infra (2)",
      "Estruturas (2)",
      "Matemática (1)",
    ]);
    expect(
      [...(all[0] as HTMLDetailsElement).querySelectorAll<HTMLElement>("[data-template-id]")].map(
        (el) => el.dataset["templateId"],
      ),
    ).toEqual(["contest-template", "file-hash"]);
    expect(
      [...(all[1] as HTMLDetailsElement).querySelectorAll<HTMLElement>("[data-template-id]")].map(
        (el) => el.dataset["templateId"],
      ),
    ).toEqual(["fenwick-tree", "long-tree"]);
    expect(
      [...(all[2] as HTMLDetailsElement).querySelectorAll<HTMLElement>("[data-template-id]")].map(
        (el) => el.dataset["templateId"],
      ),
    ).toEqual(["modpow"]);
  });

  it("toggling a category summary expands and collapses its template list", async () => {
    await setup();
    const structures = groups().find(
      (g) => g.dataset["category"] === "structures",
    ) as HTMLDetailsElement;
    expect(structures).toBeDefined();
    expect(structures.open).toBe(false);

    fireEvent.click(groupSummary(structures));
    expect(structures.open).toBe(true);
    expect(groups().find((g) => g.dataset["category"] === "infra")?.open).toBe(false);

    fireEvent.click(groupSummary(structures));
    expect(structures.open).toBe(false);
  });

  it("selecting a category in the filter expands that category automatically and returning to Todas collapses groups", async () => {
    await setup();
    const select = screen.getByRole("combobox", { name: "Categoria" });
    fireEvent.change(select, { target: { value: "math" } });

    const filtered = groups();
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.dataset["category"]).toBe("math");
    expect(filtered[0]?.open).toBe(true);
    expect(groupSummary(filtered[0] as HTMLDetailsElement).textContent).toBe("Matemática (1)");

    fireEvent.change(select, { target: { value: "" } });
    const reset = groups();
    expect(reset).toHaveLength(3);
    expect(reset.every((g) => !g.open)).toBe(true);
  });

  it("searching hides categories without matches and expands matching categories automatically", async () => {
    await setup();
    const search = screen.getByRole("searchbox", { name: "Buscar template" });

    fireEvent.change(search, { target: { value: "fenwick" } });
    const matched = groups();
    expect(matched).toHaveLength(1);
    expect(matched[0]?.dataset["category"]).toBe("structures");
    expect(matched[0]?.open).toBe(true);
    expect(groupSummary(matched[0] as HTMLDetailsElement).textContent).toBe("Estruturas (1)");

    fireEvent.change(search, { target: { value: "zzzz-no-match" } });
    expect(groups()).toHaveLength(0);
    expect(listIds()).toEqual([]);

    fireEvent.change(search, { target: { value: "" } });
    const restored = groups();
    expect(restored).toHaveLength(3);
    expect(restored.every((g) => !g.open)).toBe(true);
  });

  it("clicking a template inside a category starts the typing round and keeps title, summary, best time and trend", async () => {
    const store = memoryStore();
    for (const timeMs of [30_000, 30_000, 30_000, 20_000]) {
      appendNotebookResult(store, saved({ templateId: "fenwick-tree", timeMs }));
    }
    await setup(store);

    const structures = groups().find(
      (g) => g.dataset["category"] === "structures",
    ) as HTMLDetailsElement;
    expect(structures).toBeDefined();
    fireEvent.click(groupSummary(structures));
    expect(structures.open).toBe(true);

    const button = within(structures).getByRole("button", { name: /Árvore de Fenwick/ });
    expect(button.textContent).toContain("Soma em prefixo.");
    expect(within(button).getByTestId("template-best").textContent).toBe(seconds(20_000));
    expect(within(button).getByTestId("template-best").dataset["trend"]).toBe("faster");

    fireEvent.click(button);
    expect(shown().dataset["templateId"]).toBe("fenwick-tree");
  });
});

describe("notebook typing screen: typing a template", () => {
  it("a template is typed with auto-indent and shows the result", async () => {
    const { onRunning } = await setup();
    openTemplate("modpow");
    const [part] = notebookParts(MODPOW.code);
    expect(shown().dataset["templateId"]).toBe("modpow");
    expect(shown().textContent).toBe(part);
    expect(document.activeElement).toBe(box());
    expect(onRunning).toHaveBeenLastCalledWith(true);
    expect(screen.queryByTestId("notebook-part")).toBeNull();

    typePart(part ?? "");
    const length = typeableLength(part ?? "");
    const ms = partMs(part ?? "");
    expect(screen.getByTestId("cpm").textContent).toBe(String(Math.round((length * 60_000) / ms)));
    expect(screen.getByTestId("accuracy").textContent).toBe("100%");
    expect(screen.getByTestId("errors").textContent).toBe("0");
    expect(screen.getByTestId("time").textContent).toBe(seconds(ms));
    expect(onRunning).toHaveBeenLastCalledWith(false);
  });

  it("a long template is typed part by part", async () => {
    await setup();
    openTemplate("long-tree");
    const parts = notebookParts(LONG.code);
    expect(parts).toHaveLength(2);
    expect(screen.getByTestId("notebook-part").textContent).toBe("Parte 1 de 2");
    expect(shown().textContent).toBe(parts[0]);

    typePart(parts[0] ?? "");
    expect(screen.queryByTestId("cpm")).toBeNull();
    expect(screen.getByTestId("notebook-part").textContent).toBe("Parte 2 de 2");
    expect(shown().textContent).toBe(parts[1]);
    expect(document.activeElement).toBe(box());

    advance(5_000);
    typePart(parts[1] ?? "");
    const total = partMs(parts[0] ?? "") + partMs(parts[1] ?? "");
    expect(screen.getByTestId("time").textContent).toBe(seconds(total));
    expect(screen.getByTestId("errors").textContent).toBe("0");
  });

  it("result lists the lines with most errors", async () => {
    await setup();
    openTemplate("modpow");
    typePart(notebookParts(MODPOW.code)[0] ?? "", 1);
    expect(screen.getByTestId("errors").textContent).toBe("1");
    const worst = screen.getByTestId("worst-lines");
    const first = worst.querySelector("li");
    expect(first?.textContent).toContain("return a;");
    expect(first?.textContent).toContain("1");
  });

  it("result has no worst-lines list when the template was typed without errors", async () => {
    await setup();
    openTemplate("modpow");
    typePart(notebookParts(MODPOW.code)[0] ?? "");
    expect(screen.queryByTestId("worst-lines")).toBeNull();
  });

  it("typing a template records typing.notebook events with the template KC", async () => {
    const { store } = await setup();
    openTemplate("modpow");
    const [part] = notebookParts(MODPOW.code);
    typePart(part ?? "");
    const events = loadEvents(store);
    expect(events).toHaveLength((part ?? "").split("\n").length);
    for (const e of events) {
      expect(e.drill).toBe("typing.notebook");
      expect(e.kc).toBe("typing.notebook.modpow");
    }
    expect(events.map((e) => e.extra["i"]).sort()).toEqual([0, 1, 2]);
  });

  it("event line indexes continue across the parts of a long template", async () => {
    const { store } = await setup();
    openTemplate("long-tree");
    const parts = notebookParts(LONG.code);
    typePart(parts[0] ?? "");
    typePart(parts[1] ?? "");
    const lines = parts.join("\n").split("\n").length;
    const indexes = loadEvents(store)
      .map((e) => e.extra["i"])
      .sort((a, b) => a - b);
    expect(indexes).toEqual(Array.from({ length: lines }, (_, i) => i));
  });
});

describe("notebook typing screen: history", () => {
  it("a finished template is saved to the history and shown on the list", async () => {
    const { store } = await setup();
    openTemplate("modpow");
    const [part] = notebookParts(MODPOW.code);
    typePart(part ?? "");
    const [only] = loadNotebookResults(store);
    expect(loadNotebookResults(store)).toHaveLength(1);
    expect(only?.templateId).toBe("modpow");
    expect(only?.timeMs).toBe(partMs(part ?? ""));
    expect(only?.errors).toBe(0);
  });

  it("the list shows the best time and the trend of each template", async () => {
    const store = memoryStore();
    const id = "modpow";
    for (const timeMs of [30_000, 30_000, 30_000, 20_000]) {
      appendNotebookResult(store, saved({ templateId: id, timeMs }));
    }
    await setup(store);
    const item = screen
      .getByTestId("notebook-list")
      .querySelector<HTMLElement>(`[data-template-id="${id}"]`) as HTMLElement;
    const best = within(item).getByTestId("template-best");
    expect(best.textContent).toBe(seconds(20_000));
    expect(best.dataset["trend"]).toBe("faster");
    const untouched = screen
      .getByTestId("notebook-list")
      .querySelector<HTMLElement>('[data-template-id="fenwick-tree"]') as HTMLElement;
    expect(within(untouched).queryByTestId("template-best")).toBeNull();
  });

  it("Treinar os mais lentos is disabled without history", async () => {
    await setup();
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Treinar os mais lentos" }).disabled,
    ).toBe(true);
  });

  it("Treinar os mais lentos picks among the slowest and is deterministic for the seed", async () => {
    const store = memoryStore();
    const ids = ["contest-template", "file-hash", "fenwick-tree", "long-tree", "modpow"];
    ids.forEach((templateId, i) =>
      appendNotebookResult(store, saved({ templateId, cpm: 100 + i })),
    );
    const results = loadNotebookResults(store);
    await setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Treinar os mais lentos" }));
    const expected = pickSlowest(results, libraryTemplates(ENTRIES), SEED);
    expect(slowestIds(results)).toContain(expected?.id);
    expect(shown().dataset["templateId"]).toBe(expected?.id);
  });
});

describe("notebook typing screen: Início de prova", () => {
  it("Início de prova types the infra entries in sequence and saves the total time", async () => {
    const { store } = await setup();
    fireEvent.click(screen.getByRole("button", { name: "Início de prova" }));
    const files = [CONTEST_TEMPLATE, FILE_HASH];
    let total = 0;
    files.forEach((file, k) => {
      expect(shown().dataset["templateId"]).toBe(file.id);
      expect(screen.getByTestId("notebook-step").textContent).toBe(
        `Passo ${String(k + 1)} de 2 · ${file.title}`,
      );
      const parts = notebookParts(file.code);
      expect(parts).toHaveLength(1);
      advance(3_000);
      typePart(parts[0] ?? "");
      total += partMs(parts[0] ?? "");
    });
    expect(screen.getByTestId("time").textContent).toBe(seconds(total));
    const results = loadNotebookResults(store);
    expect(results.find((r) => r.templateId === "contest:start")?.timeMs).toBe(total);
    expect(results.map((r) => r.templateId).sort()).toEqual(
      ["contest:start", ...files.map((f) => f.id)].sort(),
    );
  });
});

/** Types one character into the input. */
function key(ch: string) {
  fireEvent.change(box(), { target: { value: ch } });
}

/** Characters of the current part shown with this mark. */
function marked(mark: "correct" | "wrong"): string {
  return [...shown().querySelectorAll<HTMLElement>(`[data-mark="${mark}"]`)]
    .map((e) => e.textContent)
    .join("");
}

describe("notebook typing screen: controls", () => {
  const MODPOW_PART = notebookParts(MODPOW.code)[0] ?? "";

  it("Escape during a template returns to the list", async () => {
    const { onRunning } = await setup();
    openTemplate("modpow");
    key("l");
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(screen.queryByTestId("notebook-code")).toBeNull();
    expect(listIds()).toContain("modpow");
    expect(onRunning).toHaveBeenLastCalledWith(false);
  });

  it("Voltar à lista on the result returns to the list", async () => {
    await setup();
    openTemplate("modpow");
    typePart(MODPOW_PART);
    fireEvent.click(screen.getByRole("button", { name: "Voltar à lista" }));
    expect(screen.queryByTestId("notebook-code")).toBeNull();
    expect(listIds()).toContain("modpow");
  });

  it("Ctrl+Enter restarts the template from the start", async () => {
    const { store } = await setup();
    openTemplate("modpow");
    key("l");
    key("l");
    expect(marked("correct")).toBe("ll");
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true });
    expect(shown().dataset["templateId"]).toBe("modpow");
    expect(marked("correct")).toBe("");
    expect(loadNotebookResults(store)).toHaveLength(0);
  });

  it("Ctrl+Enter in Início de prova restarts the contest sequence", async () => {
    await setup();
    fireEvent.click(screen.getByRole("button", { name: "Início de prova" }));
    typePart(notebookParts(CONTEST_TEMPLATE.code)[0] ?? "");
    expect(screen.getByTestId("notebook-step").textContent).toBe("Passo 2 de 2 · Hash de arquivo");
    fireEvent.keyDown(box(), { key: "Enter", ctrlKey: true, shiftKey: true });
    expect(screen.getByTestId("notebook-step").textContent).toBe(
      "Passo 1 de 2 · Template de contest",
    );
    expect(shown().dataset["templateId"]).toBe("contest-template");
  });

  it("Jogar de novo types the same template again", async () => {
    const { store } = await setup();
    openTemplate("modpow");
    typePart(MODPOW_PART);
    fireEvent.click(screen.getByRole("button", { name: "Jogar de novo" }));
    expect(screen.queryByTestId("cpm")).toBeNull();
    expect(shown().dataset["templateId"]).toBe("modpow");
    expect(marked("correct")).toBe("");
    typePart(MODPOW_PART);
    expect(screen.getByTestId("errors").textContent).toBe("0");
    expect(loadNotebookResults(store)).toHaveLength(2);
  });

  it("Tab is swallowed and types nothing", async () => {
    await setup();
    openTemplate("modpow");
    const notPrevented = fireEvent.keyDown(box(), { key: "Tab" });
    expect(notPrevented).toBe(false);
    expect(marked("correct")).toBe("");
    expect(marked("wrong")).toBe("");
  });

  it("input during composition is ignored until composition ends", async () => {
    await setup();
    openTemplate("modpow");
    fireEvent.input(box(), { target: { value: "l" }, isComposing: true });
    expect(marked("correct")).toBe("");
    fireEvent.compositionEnd(box(), { target: { value: "l" } });
    expect(marked("correct")).toBe("l");
    expect(box().value).toBe("");
  });

  it("clicking the code focuses the input", async () => {
    await setup();
    openTemplate("modpow");
    box().blur();
    expect(document.activeElement).not.toBe(box());
    fireEvent.click(shown());
    expect(document.activeElement).toBe(box());
  });

  it("keys after the result change nothing", async () => {
    const { store } = await setup();
    openTemplate("modpow");
    typePart(MODPOW_PART);
    const events = loadEvents(store).length;
    key("x");
    fireEvent.keyDown(box(), { key: "Backspace" });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(screen.getByTestId("errors").textContent).toBe("0");
    expect(marked("wrong")).toBe("");
    expect(loadEvents(store)).toHaveLength(events);
    expect(loadNotebookResults(store)).toHaveLength(1);
  });

  it("the list shows the slower and steady trend arrows", async () => {
    const store = memoryStore();
    for (const timeMs of [20_000, 30_000]) {
      appendNotebookResult(store, saved({ templateId: "modpow", timeMs }));
    }
    for (const timeMs of [20_000, 20_000]) {
      appendNotebookResult(store, saved({ templateId: "fenwick-tree", timeMs }));
    }
    await setup(store);
    const item = (id: string) =>
      screen
        .getByTestId("notebook-list")
        .querySelector<HTMLElement>(`[data-template-id="${id}"]`) as HTMLElement;
    const slower = item("modpow");
    expect(within(slower).getByTestId("template-best").dataset["trend"]).toBe("slower");
    expect(slower.textContent).toContain("↑");
    const steady = item("fenwick-tree");
    expect(within(steady).getByTestId("template-best").dataset["trend"]).toBe("steady");
    expect(steady.textContent).toContain("→");
  });

  it("choosing another Digitação tab calls onSelectTab", async () => {
    const { onSelectTab } = await setup();
    const tabs = screen.getByRole("navigation", { name: "Digitação" });
    fireEvent.click(within(tabs).getByRole("button", { name: "Código" }));
    expect(onSelectTab).toHaveBeenCalledWith("typing");
  });

  it("choosing a tab without onSelectTab does nothing", async () => {
    render(
      <NotebookTypingScreen
        clock={clock}
        store={memoryStore()}
        newSeed={() => SEED}
        load={() => Promise.resolve(ENTRIES)}
        onBack={vi.fn()}
      />,
    );
    await act(() => Promise.resolve());
    const tabs = screen.getByRole("navigation", { name: "Digitação" });
    fireEvent.click(within(tabs).getByRole("button", { name: "Código" }));
    expect(listIds()).toContain("modpow");
  });

  it("worst lines are listed from most to fewest errors", async () => {
    await setup();
    openTemplate("modpow");
    const [first, second, third] = MODPOW_PART.split("\n").map((l) => l.trimStart());
    const typeLine = (line: string, mistakes: number) => {
      for (let i = 0; i < mistakes; i++) {
        key("~");
        fireEvent.keyDown(box(), { key: "Backspace" });
      }
      for (const ch of line) key(ch);
    };
    typeLine(first ?? "", 1);
    fireEvent.keyDown(box(), { key: "Enter" });
    typeLine(second ?? "", 2);
    fireEvent.keyDown(box(), { key: "Enter" });
    typeLine(third ?? "", 0);
    const items = [...screen.getByTestId("worst-lines").querySelectorAll("li")].map(
      (li) => li.textContent,
    );
    expect(items).toEqual(["return a; · 2", "ll pw(ll a) { · 1"]);
  });

  it("a wrong space and a wrong line break are marked", async () => {
    await setup();
    openTemplate("modpow");
    key("l");
    key("l");
    key("x");
    const space = shown().querySelector<HTMLElement>(".space");
    expect(space?.dataset["mark"]).toBe("wrong");
    expect(space?.textContent).toBe(" ");
    fireEvent.keyDown(box(), { key: "Backspace" });
    for (const ch of " pw(ll a) {") key(ch);
    key("x");
    expect(marked("wrong")).toBe("↵\n");
  });
});

describe("notebook typing screen: direct entry (T152 AC-2)", () => {
  it("starts typing initialTemplateId once loaded and returns to the list on Escape", async () => {
    const onConsumeInitial = vi.fn();
    await setup(memoryStore(), ENTRIES, {
      initialTemplateId: "fenwick-tree",
      onConsumeInitial,
    });

    expect(shown().dataset["templateId"]).toBe("fenwick-tree");
    expect(onConsumeInitial).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(box(), { key: "Escape" });
    expect(screen.queryByTestId("notebook-code")).toBeNull();
    expect(listIds()).toContain("fenwick-tree");
  });
});
