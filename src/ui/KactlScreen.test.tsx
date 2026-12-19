// @vitest-environment jsdom
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { KACTL_DATA } from "../ref/kactl";
import { permissionNotice, THIRD_PARTY_NOTICE } from "../ref/kactl/license";
import type { KactlEntry, KactlFull } from "../ref/kactl/model";
import * as kactlNotes from "../ref/kactl/notes";
import { NOTICE_TEXTS } from "../ref/kactl/notices";
import { allRows, countOf, findEntry, searchKactl, summary } from "../ref/kactl/query";
import { treeUrl } from "../ref/kactl/source";
import { memoryStore } from "../storage/history";
import { App } from "./App";
import { KactlScreen } from "./KactlScreen";

// T63 AC-9: the KACTL area of the reference: topics, topic, algorithm, link-only page,
// licence notices, search, path back and hash links.

beforeEach(() => {
  history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
  Reflect.deleteProperty(navigator, "clipboard");
});

const entryAt = (topic: string, id: string): KactlEntry => {
  const entry = findEntry(KACTL_DATA, topic, id);
  if (entry === null) throw new Error(`no entry ${topic}/${id}`);
  return entry;
};
const fullAt = (topic: string, id: string): KactlFull => {
  const entry = entryAt(topic, id);
  if (entry.kind !== "full") throw new Error(`${id} is link-only`);
  return entry;
};
const algorithms = (n: number) => `${String(n)} ${n === 1 ? "algoritmo" : "algoritmos"}`;

const search = () => screen.getByRole("searchbox", { name: "Buscar no KACTL" });
const article = (name: string) => screen.getByRole("article", { name });
const h2 = () => screen.getByRole("heading", { level: 2 }).textContent;
const go = (hash: string) => {
  act(() => {
    history.replaceState(null, "", `/${hash}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
};
const openAt = (hash: string) => {
  history.replaceState(null, "", `/${hash}`);
  render(<KactlScreen />);
};
const credits = (name: string) => within(article(name)).getByLabelText("Créditos");
const pathNav = () => screen.getByRole("navigation", { name: "Caminho" });

const FLOYD = fullAt("graph", "floydwarshall");

describe("KactlScreen home", () => {
  it("renders unified Referência heading and GroupTabs", () => {
    render(<KactlScreen />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Referência");
    const nav = screen.getByRole("navigation", { name: "Referência" });
    expect(
      within(nav)
        .getAllByRole("button")
        .map((b) => b.textContent),
    ).toEqual(["C++", "Python", "KACTL", "Biblioteca"]);
    expect(within(nav).getByRole("button", { name: "KACTL" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("home lists every topic with its algorithm count", () => {
    render(<KactlScreen />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Referência");
    expect(screen.getByTestId("kactl-screen").textContent).toContain(
      "KTH Algorithm Competition Template Library, versão a699a7a.",
    );
    expect(screen.getByTestId("kactl-count").textContent).toBe("145 algoritmos");
    const list = screen.getByRole("list", { name: "Tópicos" });
    expect(list.className).toBe("ref-topics");
    const links = within(list).getAllByRole("link");
    expect(links.every((l) => l.classList.contains("ref-topic-card"))).toBe(true);
    expect(links.map((l) => l.querySelector(".ref-topic-title")?.textContent)).toEqual(
      KACTL_DATA.topics.map((t) => t.title),
    );
    expect(links.map((l) => l.getAttribute("href"))).toEqual(
      KACTL_DATA.topics.map((t) => `#kactl/${t.id}`),
    );
    const items = within(list).getAllByRole("listitem");
    KACTL_DATA.topics.forEach((t, i) => {
      expect(items[i]?.textContent, t.id).toContain(algorithms(countOf(t)));
    });
    expect(items.at(-1)?.textContent).toContain("1 algoritmo");
    expect(items.at(-1)?.textContent).not.toContain("1 algoritmos");
    expect(screen.queryByRole("navigation", { name: "Caminho" })).toBeNull();
  });

  it("home links the repository at the pinned commit", () => {
    render(<KactlScreen />);
    const repo = screen.getByRole("link", { name: "repositório" });
    expect(repo.getAttribute("href")).toBe(treeUrl(KACTL_DATA.commit));
    expect(repo.getAttribute("target")).toBe("_blank");
    expect(repo.getAttribute("rel")).toBe("noreferrer");
  });
});

describe("KactlScreen topic", () => {
  it("topic link opens the topic with its sections and compact rows", () => {
    render(<KactlScreen />);
    fireEvent.click(screen.getByRole("link", { name: /^Grafos/ }));
    expect(window.location.hash).toBe("#kactl/graph");
    expect(h2()).toBe("Grafos");
    expect(document.querySelector(".ref-topic-page")).not.toBeNull();
    const graph = KACTL_DATA.topics.find((t) => t.id === "graph");
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(
      graph?.sections.map((s) => s.title),
    );
    expect(document.querySelectorAll(".kactl-subsection")).toHaveLength(
      graph?.sections.length ?? 0,
    );
    const floyd = screen.getByRole("link", { name: "FloydWarshall" });
    expect(floyd.classList.contains("ref-row-title")).toBe(true);
    expect(floyd.getAttribute("href")).toBe("#kactl/graph/floydwarshall");
    const floydRow = floyd.closest("li");
    expect(floydRow?.classList.contains("ref-entry-row")).toBe(true);
    expect(floydRow?.parentElement?.classList.contains("ref-entry-list")).toBe(true);
    expect(floydRow?.querySelector(".ref-row-when")?.textContent).toBe(summary(FLOYD));
    expect(floydRow?.querySelector(".ref-row-badges")?.textContent).toContain("O(N^3)");
    expect(floydRow?.textContent).not.toContain("só link");
    // T71: MinCut is published with the maintainer's permission, no longer link-only.
    const minCutRow = screen.getByRole("link", { name: "MinCut" }).closest("li");
    expect(minCutRow?.textContent).not.toContain("só link");
    expect(minCutRow?.textContent).toContain(summary(fullAt("graph", "mincut")));
    expect(screen.queryAllByText("só link")).toHaveLength(0);
    const nav = pathNav();
    expect(within(nav).getByRole("link", { name: "KACTL" }).getAttribute("href")).toBe("#kactl");
    expect(nav.textContent).toContain("Grafos");
  });

  it("topic without section titles shows only the Outros heading", () => {
    openAt("#kactl/data-structures");
    expect(h2()).toBe("Estruturas de dados");
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Outros",
    ]);
    expect(screen.getAllByRole("link", { name: /^[A-Za-z0-9.-]+$/ }).length).toBeGreaterThan(13);
  });

  it("topic rows fall back to Portuguese note or path when KACTL summary is empty", () => {
    openAt("#kactl/contest");
    const templateRow = screen.getByRole("link", { name: "template.cpp" }).closest("li");
    const hashRow = screen.getByRole("link", { name: "hash.sh" }).closest("li");
    expect(templateRow?.querySelector(".ref-row-when")?.textContent?.trim()).toBeTruthy();
    expect(hashRow?.querySelector(".ref-row-when")?.textContent?.trim()).toBeTruthy();
  });
});

describe("KactlScreen algorithm", () => {
  it("entry page shows description, complexity, code and credits", () => {
    openAt("#kactl/graph/floydwarshall");
    const floyd = article("FloydWarshall");
    expect(within(floyd).getByTestId("kactl-description").textContent).toBe(FLOYD.description);
    expect(within(floyd).getByTestId("kactl-time").textContent).toBe("complexidade: O(N^3)");
    expect(within(floyd).getByTestId("kactl-code").textContent).toBe(FLOYD.code);
    expect(within(floyd).getByRole("button", { name: "copiar" })).toBeTruthy();
    expect(within(floyd).queryByTestId("kactl-usage")).toBeNull();
    const box = credits("FloydWarshall");
    expect(box.textContent).toContain("Autor: Simon Lindholm");
    expect(box.textContent).toContain("Data: 2016-12-15");
    expect(box.textContent).toContain("Status: slightly tested");
    expect(box.textContent).toContain("Fonte:");
    expect(box.textContent).toContain("Licença:");
    const source = FLOYD.source ?? "";
    expect(within(box).getByRole("link", { name: source }).getAttribute("href")).toBe(source);
    expect(within(box).getByRole("link", { name: "CC0" }).getAttribute("href")).toBe(
      "https://creativecommons.org/publicdomain/zero/1.0/",
    );
    expect(within(box).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      FLOYD.url,
    );
    expect(screen.queryByText("texto da licença")).toBeNull();
    const nav = pathNav();
    expect(
      within(nav)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["KACTL", "Grafos"]);
    expect(nav.textContent).toContain("FloydWarshall");
  });

  it("entry page shows usage and the files it depends on", () => {
    const withUsage = allRows(KACTL_DATA)
      .map((r) => r.entry)
      .find((e): e is KactlFull => e.kind === "full" && e.usage !== undefined);
    expect(withUsage).toBeDefined();
    openAt(`#kactl/${withUsage?.topic ?? ""}/${withUsage?.id ?? ""}`);
    expect(screen.getByTestId("kactl-usage").textContent).toBe(withUsage?.usage);

    go("#kactl/geometry/hulldiameter");
    expect(within(article("HullDiameter")).getByText("depende de: Point.h")).toBeTruthy();
  });

  it("copy puts the code on the clipboard", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    openAt("#kactl/graph/floydwarshall");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "copiar" }));
      await Promise.resolve();
    });
    expect(writeText).toHaveBeenCalledWith(FLOYD.code);
    expect(screen.getByRole("button", { name: "copiado" })).toBeTruthy();
  });

  it("copy without a clipboard does nothing", () => {
    openAt("#kactl/graph/floydwarshall");
    fireEvent.click(screen.getByRole("button", { name: "copiar" }));
    expect(screen.getByRole("button", { name: "copiar" })).toBeTruthy();
  });

  it("entry page without code shows description and credits but no code or copy", () => {
    const knuth = fullAt("various", "knuthdp");
    expect(knuth.code).toBe("");
    openAt("#kactl/various/knuthdp");
    const page = article("KnuthDP");
    expect(within(page).getByTestId("kactl-description").textContent).toBe(knuth.description);
    expect(within(page).getByTestId("kactl-time").textContent).toBe("complexidade: O(N^2)");
    expect(within(page).queryByTestId("kactl-code")).toBeNull();
    expect(within(page).queryByRole("button", { name: "copiar" })).toBeNull();
    expect(within(page).queryByRole("button", { name: "copiado" })).toBeNull();
    expect(within(page).queryByTestId("kactl-link-only")).toBeNull();
    const box = credits("KnuthDP");
    expect(box.textContent).toContain("Autor: Simon Lindholm");
    expect(within(box).getByRole("link", { name: "CC0" })).toBeTruthy();
    expect(within(box).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      knuth.url,
    );
  });

  it("link-only entry shows the blurb and why the code is not here", () => {
    // T71 AC-6: the pinned commit has no link-only entry left; the link-only page is proven
    // with fixture data in KactlScreen.link.test.tsx. The three former link-only pages
    // (missing, unconfirmed, unknown) now show their entry instead.
    const minCut = fullAt("graph", "mincut");
    openAt("#kactl/graph/mincut");
    const page = article("MinCut");
    expect(within(page).queryByTestId("kactl-blurb")).toBeNull();
    expect(within(page).queryByTestId("kactl-link-only")).toBeNull();
    expect(within(page).getByTestId("kactl-description").textContent).toBe(minCut.description);
    expect(within(page).queryByTestId("kactl-code")).toBeNull();
    expect(within(page).queryByRole("button", { name: "copiar" })).toBeNull();
    expect(within(page).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      minCut.url,
    );

    go("#kactl/numerical/simplex");
    expect(screen.queryByTestId("kactl-link-only")).toBeNull();
    expect(screen.getByTestId("kactl-code").textContent).toBe(fullAt("numerical", "simplex").code);
    go("#kactl/strings/suffixarray");
    expect(screen.queryByTestId("kactl-link-only")).toBeNull();
    expect(screen.getByTestId("kactl-code").textContent).toBe(
      fullAt("strings", "suffixarray").code,
    );
  });

  it("licence notice shows the full text the licence requires", () => {
    openAt("#kactl/numerical/fastsubsettransform");
    const box = credits("FastSubsetTransform");
    expect(
      within(box)
        .getByRole("link", { name: "GNU Free Documentation License 1.2" })
        .getAttribute("href"),
    ).toBe("https://www.gnu.org/licenses/old-licenses/fdl-1.2.html");
    expect(screen.getByText("texto da licença")).toBeTruthy();
    expect(screen.getByTestId("kactl-notice").textContent).toBe(NOTICE_TEXTS["GFDL-1.2"]);

    go("#kactl/geometry/fastdelaunay");
    expect(screen.getByTestId("kactl-notice").textContent).toBe(
      NOTICE_TEXTS["MIT-delaunay-triangulation"],
    );
    expect(within(credits("FastDelaunay")).getByRole("link", { name: "MIT" })).toBeTruthy();

    go("#kactl/geometry/hulldiameter");
    expect(screen.getByTestId("kactl-notice").textContent).toBe(NOTICE_TEXTS["BSL-1.0"]);
    expect(
      within(credits("HullDiameter")).getByRole("link", { name: "Boost Software License 1.0" }),
    ).toBeTruthy();
  });
});

// T71 AC-5: entries published with the maintainer's permission (ADR-T71-1).
describe("KactlScreen maintainer permission", () => {
  it("permission page shows the highlighted code, the file licence field and the references", () => {
    const simplex = fullAt("numerical", "simplex");
    openAt("#kactl/numerical/simplex");
    const page = article("Simplex");
    const code = within(page).getByTestId("kactl-code");
    expect(code.textContent).toBe(simplex.code);
    expect(code.querySelector('[class^="syn-"]')).not.toBeNull();
    expect(within(page).getByRole("button", { name: "copiar" })).toBeTruthy();
    expect(within(page).queryByTestId("kactl-link-only")).toBeNull();
    const box = credits("Simplex");
    expect(within(box).getByTestId("kactl-permission").textContent).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: MIT",
    );
    expect(within(box).getByTestId("kactl-permission").textContent).toBe(permissionNotice("MIT"));
    expect(within(box).getByTestId("kactl-third-party").textContent).toBe(THIRD_PARTY_NOTICE);
    expect(box.textContent).toContain("Autor: Stanford");
    expect(box.textContent).toContain("Fonte: Stanford Notebook");
    expect(box.textContent).toContain("Status: seems to work?");
    expect(box.textContent).not.toContain("Licença:");
    expect(within(box).queryByRole("link", { name: "MIT" })).toBeNull();
    expect(within(box).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      simplex.url,
    );
    expect(screen.queryByText("texto da licença")).toBeNull();
  });

  it("permission page shows ausente or Unknown as the file licence field", () => {
    openAt("#kactl/graph/mincut");
    const box = credits("MinCut");
    expect(within(box).getByTestId("kactl-permission").textContent).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: ausente",
    );
    expect(within(box).getByTestId("kactl-third-party").textContent).toBe(THIRD_PARTY_NOTICE);
    expect(box.textContent).toContain("Autor: Simon Lindholm");
    expect(box.textContent).toContain("Data: 2015-05-13");
    expect(box.textContent).toContain("Fonte: Wikipedia");
    expect(within(article("MinCut")).queryByTestId("kactl-code")).toBeNull();

    go("#kactl/strings/suffixarray");
    const suffixArray = credits("SuffixArray");
    expect(within(suffixArray).getByTestId("kactl-permission").textContent).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: Unknown",
    );
    expect(suffixArray.textContent).toContain("Autor: 罗穗骞, chilli");
  });

  it("permission page without a source has no third-party notice", () => {
    const template = fullAt("contest", "template-cpp");
    openAt("#kactl/contest/template-cpp");
    const page = article("template.cpp");
    expect(within(page).getByTestId("kactl-code").textContent).toBe(template.code);
    expect(within(page).getByText("depende de: bits/stdc++.h")).toBeTruthy();
    const box = credits("template.cpp");
    expect(within(box).getByTestId("kactl-permission").textContent).toBe(
      "publicado com permissão do mantenedor do KACTL; licença do arquivo: ausente",
    );
    expect(within(box).queryByTestId("kactl-third-party")).toBeNull();
    expect(box.textContent).not.toContain("Autor:");
    expect(box.textContent).not.toContain("Fonte:");
    expect(within(box).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      template.url,
    );
  });

  it("pages under the five licences show neither permission notice", () => {
    openAt("#kactl/graph/floydwarshall");
    expect(screen.queryByTestId("kactl-permission")).toBeNull();
    expect(screen.queryByTestId("kactl-third-party")).toBeNull();
    for (const hash of [
      "#kactl/geometry/fastdelaunay",
      "#kactl/numerical/fastsubsettransform",
      "#kactl/geometry/convexhull",
    ]) {
      go(hash);
      expect(screen.queryByTestId("kactl-permission"), hash).toBeNull();
      expect(screen.queryByTestId("kactl-third-party"), hash).toBeNull();
      expect(screen.getByText("Licença:", { exact: false }), hash).toBeTruthy();
    }
  });
});

describe("KactlScreen search and navigation", () => {
  it("/ focuses the search and typing searches every topic", () => {
    render(<KactlScreen />);
    fireEvent.keyDown(window, { key: "/", ctrlKey: true });
    expect(document.activeElement).not.toBe(search());
    expect(fireEvent.keyDown(document.body, { key: "/" })).toBe(false);
    expect(document.activeElement).toBe(search());
    expect(fireEvent.keyDown(search(), { key: "/" })).toBe(true);

    fireEvent.change(search(), { target: { value: "fourier" } });
    const expected = searchKactl(allRows(KACTL_DATA), "fourier");
    const results = screen.getByRole("list", { name: "Resultados" });
    const links = within(results).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(expected.map((r) => r.entry.name));
    expect(links[0]?.textContent).toBe("FastFourierTransform");
    expect(links[0]?.closest("li")?.textContent).toContain("Numérico");
    expect(screen.getByTestId("kactl-count").textContent).toBe(algorithms(expected.length));

    fireEvent.change(search(), { target: { value: "zzzzqqq" } });
    expect(screen.getByText("Nenhum algoritmo encontrado.")).toBeTruthy();
    expect(screen.getByTestId("kactl-count").textContent).toBe("0 algoritmos");

    fireEvent.keyDown(search(), { key: "Escape" });
    expect((search() as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("clicking a result opens the entry and clears the search", () => {
    render(<KactlScreen />);
    fireEvent.change(search(), { target: { value: "floyd" } });
    fireEvent.click(
      within(screen.getByRole("list", { name: "Resultados" })).getByRole("link", {
        name: "FloydWarshall",
      }),
    );
    expect(window.location.hash).toBe("#kactl/graph/floydwarshall");
    expect(article("FloydWarshall")).toBeTruthy();
    expect((search() as HTMLInputElement).value).toBe("");
  });

  it("path links return to the topic and to the topics", () => {
    openAt("#kactl/graph/floydwarshall");
    fireEvent.click(within(pathNav()).getByRole("link", { name: "Grafos" }));
    expect(window.location.hash).toBe("#kactl/graph");
    expect(h2()).toBe("Grafos");
    fireEvent.click(within(pathNav()).getByRole("link", { name: "KACTL" }));
    expect(window.location.hash).toBe("#kactl");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("hash changes switch the view and unknown targets fall back", () => {
    render(<KactlScreen />);
    go("#kactl/strings");
    expect(h2()).toBe("Strings");
    go("#kactl/strings/nope");
    expect(h2()).toBe("Strings");
    go("#kactl/nope");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
    go("#kactl/graph/dinic");
    expect(article("Dinic")).toBeTruthy();
  });

  it("quick filters filter algorithms by topic and license", () => {
    render(<KactlScreen />);
    const topicSelect = screen.getByRole("combobox", { name: "Filtrar por tópico" });
    const licenseSelect = screen.getByRole("combobox", { name: "Filtrar por licença" });

    fireEvent.change(topicSelect, { target: { value: "numerical" } });
    const numericalCount = countOf(KACTL_DATA.topics.find((t) => t.id === "numerical")!);
    expect(screen.getByTestId("kactl-count").textContent).toBe(algorithms(numericalCount));
    const results = screen.getByRole("list", { name: "Resultados" });
    expect(within(results).getByRole("link", { name: "Simplex" })).toBeTruthy();

    fireEvent.change(licenseSelect, { target: { value: "maintainer-permission" } });
    const permInNumerical = allRows(KACTL_DATA).filter(
      (r) =>
        r.entry.topic === "numerical" &&
        r.entry.kind === "full" &&
        r.entry.license === "maintainer-permission",
    );
    expect(screen.getByTestId("kactl-count").textContent).toBe(algorithms(permInNumerical.length));
    expect(
      within(screen.getByRole("list", { name: "Resultados" })).getByRole("link", {
        name: "Simplex",
      }),
    ).toBeTruthy();

    fireEvent.change(topicSelect, { target: { value: "" } });
    fireEvent.change(licenseSelect, { target: { value: "" } });
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("entry page shows prev/next pager within topic and optional portuguese note", () => {
    vi.spyOn(kactlNotes, "kactlTopicNote").mockImplementation((topic) =>
      topic === "graph"
        ? {
            summary: "Grafos e fluxos.",
            intro: "Algoritmos de caminhos mínimos e fluxos.",
          }
        : undefined,
    );
    vi.spyOn(kactlNotes, "kactlEntryNote").mockImplementation((topic, id) =>
      topic === "graph" && id === "floydwarshall"
        ? {
            when: "Use quando quiser menor caminho entre todos os pares com N pequeno.",
            explain: "Relaxa caminhos via vértice intermediário k.",
            pitfalls: ["Atenção a ciclos negativos."],
          }
        : undefined,
    );

    openAt("#kactl/graph");
    expect(screen.getByTestId("ref-topic-intro").textContent).toContain(
      "Algoritmos de caminhos mínimos e fluxos.",
    );

    const graphEntries = KACTL_DATA.topics
      .find((t) => t.id === "graph")!
      .sections.flatMap((s) => s.entries);
    const idx = graphEntries.findIndex((e) => e.id === "floydwarshall");
    const prev = idx > 0 ? graphEntries[idx - 1] : undefined;
    const next = idx < graphEntries.length - 1 ? graphEntries[idx + 1] : undefined;

    go("#kactl/graph/floydwarshall");
    expect(screen.getByTestId("kactl-note-when").textContent).toContain(
      "menor caminho entre todos os pares",
    );
    expect(screen.getByTestId("kactl-note-explain").textContent).toContain(
      "vértice intermediário k",
    );
    expect(screen.getByTestId("kactl-note-pitfalls").textContent).toContain("ciclos negativos");

    const pager = screen.getByRole("navigation", { name: "Navegação no tópico" });
    if (prev !== undefined) {
      expect(
        within(pager)
          .getByRole("link", { name: new RegExp(prev.name) })
          .getAttribute("href"),
      ).toBe(`#kactl/graph/${prev.id}`);
    }
    if (next !== undefined) {
      expect(
        within(pager)
          .getByRole("link", { name: new RegExp(next.name) })
          .getAttribute("href"),
      ).toBe(`#kactl/graph/${next.id}`);
    }
  });

  it("renders Explicação visual section only when kactl note has visuals", () => {
    vi.spyOn(kactlNotes, "kactlEntryNote").mockImplementation((topic, id) => {
      if (topic === "graph" && id === "floydwarshall") {
        return {
          when: "Use quando quiser menor caminho entre todos os pares com N pequeno.",
          explain: "Relaxa caminhos via vértice intermediário k.",
          visuals: [
            {
              kind: "steps",
              title: "Iterações de k",
              columns: ["k", "dist[0][2]"],
              rows: [{ cells: ["0", { text: "7", code: true, tone: "accent" }] }],
            },
          ],
        };
      }
      if (topic === "graph" && id === "bellmanford") {
        return {
          when: "Use com arestas negativas.",
          visuals: [],
        };
      }
      return undefined;
    });

    openAt("#kactl/graph/floydwarshall");
    const floydCard = article("FloydWarshall");
    const visualsSection = within(floydCard).getByTestId("kactl-visuals");
    expect(
      within(visualsSection).getByRole("heading", { level: 3, name: "Explicação visual" }),
    ).toBeTruthy();
    expect(within(visualsSection).getByRole("table")).toBeTruthy();

    const headings = within(floydCard)
      .getAllByRole("heading", { level: 3 })
      .map((h) => h.textContent);
    expect(headings.indexOf("Explicação visual")).toBeLessThan(headings.indexOf("Como funciona"));

    // Entry with empty visuals or no note hides Explicação visual.
    go("#kactl/graph/bellmanford");
    expect(screen.queryByTestId("kactl-visuals")).toBeNull();
    expect(screen.queryByRole("heading", { name: "Explicação visual" })).toBeNull();

    go("#kactl/graph/topo_sort");
    expect(screen.queryByTestId("kactl-visuals")).toBeNull();
  });

  // T106 AC-5: real Portuguese topic and entry notes rendered alongside preserved credits and notices.
  it("renders real Portuguese topic and entry notes alongside preserved credits and permission notices", () => {
    render(<KactlScreen />);
    const topicList = screen.getByRole("list", { name: "Tópicos" });
    const topicItems = within(topicList).getAllByRole("listitem");
    expect(topicItems).toHaveLength(KACTL_DATA.topics.length);
    for (let i = 0; i < KACTL_DATA.topics.length; i += 1) {
      const topic = KACTL_DATA.topics[i]!;
      const topicNote = kactlNotes.kactlTopicNote(topic.id);
      expect(topicNote?.summary, topic.id).toBeTruthy();
      expect(topicItems[i]?.textContent, topic.id).toContain(topicNote?.summary ?? "");
    }

    go("#kactl/graph");
    const graphNote = kactlNotes.kactlTopicNote("graph");
    expect(graphNote?.intro).toBeTruthy();
    expect(screen.getByTestId("ref-topic-intro").textContent).toBe(graphNote?.intro);
    expect(screen.getByRole("table")).toBeTruthy();

    const visualEntry = Object.entries(kactlNotes.KACTL_ENTRY_NOTES).find(
      ([, note]) => (note.visuals?.length ?? 0) > 0,
    );
    expect(visualEntry).toBeDefined();
    const [visualKey] = visualEntry!;
    const [visualTopic, visualId] = visualKey.split("/") as [string, string];
    const visualMeta = entryAt(visualTopic, visualId);
    go(`#kactl/${visualTopic}/${visualId}`);
    const visualCard = article(visualMeta.name);
    expect(within(visualCard).getByTestId("kactl-note-when").textContent).toContain("Quando usar");
    expect(within(visualCard).getByTestId("kactl-visuals")).toBeTruthy();
    expect(
      within(visualCard).getByRole("heading", { level: 3, name: "Explicação visual" }),
    ).toBeTruthy();
    expect(within(visualCard).getByTestId("kactl-note-explain").textContent).toContain(
      "Como funciona",
    );
    expect(within(visualCard).getByTestId("kactl-note-pitfalls").textContent).toContain(
      "Armadilhas",
    );
    expect(credits(visualMeta.name)).toBeTruthy();

    go("#kactl/strings/suffixarray");
    const suffixCard = article("SuffixArray");
    expect(within(suffixCard).getByTestId("kactl-note-when")).toBeTruthy();
    expect(within(suffixCard).getByTestId("kactl-note-explain")).toBeTruthy();
    expect(within(suffixCard).getByTestId("kactl-note-pitfalls")).toBeTruthy();
    const suffixCredits = credits("SuffixArray");
    expect(within(suffixCredits).getByTestId("kactl-permission").textContent).toBe(
      permissionNotice("Unknown"),
    );
    expect(within(suffixCredits).getByTestId("kactl-third-party").textContent).toBe(
      THIRD_PARTY_NOTICE,
    );

    go("#kactl/various/knuthdp");
    const knuthCard = article("KnuthDP");
    expect(within(knuthCard).queryByTestId("kactl-note-when")).toBeNull();
    expect(within(knuthCard).queryByTestId("kactl-visuals")).toBeNull();
    expect(within(knuthCard).queryByTestId("kactl-note-explain")).toBeNull();
    expect(within(knuthCard).queryByTestId("kactl-note-pitfalls")).toBeNull();
    expect(credits("KnuthDP")).toBeTruthy();
  });
});

describe("KactlScreen in the app", () => {
  it("app opens KACTL from the hash", () => {
    history.replaceState(null, "", "/#kactl/graph/floydwarshall");
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);
    expect(screen.getByRole("heading", { level: 1, name: "Referência" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "KACTL" }).getAttribute("aria-pressed")).toBe("true");
    expect(article("FloydWarshall")).toBeTruthy();
  });

  it("app switches to KACTL when the hash changes and back to C++", () => {
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);
    expect(screen.queryByRole("heading", { level: 1, name: "Referência" })).toBeNull();
    go("#kactl/geometry");
    expect(screen.getByRole("heading", { level: 1, name: "Referência" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "KACTL" }).getAttribute("aria-pressed")).toBe("true");
    expect(h2()).toBe("Geometria");
    go("#cpp/sort");
    expect(screen.getByRole("heading", { level: 1, name: "Referência" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "C++" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("tree item opens the KACTL topics", () => {
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);
    fireEvent.click(screen.getByRole("radio", { name: "KACTL" }));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Referência");
    expect(screen.getByRole("button", { name: "KACTL" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("list", { name: "Tópicos" })).toBeTruthy();
  });

  it("pager navigates to next and previous entries and GroupTabs switches from KACTL", () => {
    const graphEntries = KACTL_DATA.topics
      .find((t) => t.id === "graph")!
      .sections.flatMap((s) => s.entries);
    const idx = graphEntries.findIndex((e) => e.id === "floydwarshall");
    const prev = graphEntries[idx - 1]!;
    const next = graphEntries[idx + 1]!;

    history.replaceState(null, "", "/#kactl/graph/floydwarshall");
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 5} />);

    const pager = screen.getByRole("navigation", { name: "Navegação no tópico" });
    fireEvent.click(within(pager).getByRole("link", { name: new RegExp(next.name) }));
    expect(window.location.hash).toBe(`#kactl/graph/${next.id}`);
    expect(article(next.name)).toBeTruthy();

    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Navegação no tópico" })).getByRole("link", {
        name: new RegExp("FloydWarshall"),
      }),
    );
    expect(window.location.hash).toBe("#kactl/graph/floydwarshall");
    expect(article("FloydWarshall")).toBeTruthy();

    fireEvent.click(
      within(screen.getByRole("navigation", { name: "Navegação no tópico" })).getByRole("link", {
        name: new RegExp(prev.name),
      }),
    );
    expect(window.location.hash).toBe(`#kactl/graph/${prev.id}`);
    expect(article(prev.name)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "KACTL" }));
    expect(screen.getByRole("button", { name: "KACTL" }).getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "C++" }));
    expect(screen.getByRole("button", { name: "C++" }).getAttribute("aria-pressed")).toBe("true");
  });
});

// T142 AC-3: the KACTL note shows "Quando não usar" after "Quando usar", and
// "Entrada e saída" after "Complexidade" and before the visuals.
describe("KactlScreen heuristic pilot blocks", () => {
  const before = (a: Element, b: Element) =>
    (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  it("T142 AC-3 note with whenNot and io shows both blocks in heuristic order", () => {
    const note = kactlNotes.kactlEntryNote("graph", "dinic");
    openAt("#kactl/graph/dinic");

    const card = article(entryAt("graph", "dinic").name);
    const whenNot = within(card).getByTestId("kactl-note-when-not");
    const io = within(card).getByTestId("kactl-note-io");
    expect(whenNot.textContent).toContain("Quando não usar");
    expect(whenNot.textContent).toContain(note?.whenNot ?? "missing whenNot");
    expect(io.textContent).toContain("Entrada e saída");
    expect(within(io).getByTestId("kactl-io-text").textContent).toBe(note?.io);

    expect(before(within(card).getByTestId("kactl-note-when"), whenNot)).toBe(true);
    expect(before(within(card).getByTestId("kactl-code"), io)).toBe(true);
    expect(before(io, within(card).getByTestId("kactl-visuals"))).toBe(true);
  });

  it("T142 AC-3 note without whenNot and io shows neither block", () => {
    openAt("#kactl/graph/floydwarshall");

    const card = article(FLOYD.name);
    expect(within(card).getByTestId("kactl-note-when")).toBeTruthy();
    expect(within(card).queryByTestId("kactl-note-when-not")).toBeNull();
    expect(within(card).queryByTestId("kactl-note-io")).toBeNull();
  });
});
