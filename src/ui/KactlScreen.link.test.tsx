// @vitest-environment jsdom
import { act, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KactlData, KactlLink, LinkOnlyReason } from "../ref/kactl/model";
import { KactlScreen } from "./KactlScreen";

// T63 AC-9, moved by T71 AC-6: the link-only page and row. The pinned commit has no
// link-only entry left (ADR-T71-1), but the mechanism stays for future imports, so it is
// proven here with fixture data.

const { DATA } = vi.hoisted(() => {
  const link = (topic: string, name: string, reason: LinkOnlyReason, blurb: string): KactlLink => ({
    kind: "link",
    id: name.toLowerCase(),
    name,
    path: `${topic}/${name}.h`,
    topic,
    url: `https://github.com/kth-competitive-programming/kactl/blob/abc/content/${topic}/${name}.h`,
    reason,
    blurb,
  });
  const data: KactlData = {
    commit: "abc",
    topics: [
      {
        id: "graph",
        title: "Grafos",
        sections: [
          {
            title: "Network flow",
            entries: [
              link("graph", "MinCut", "missing", "Corte mínimo depois do fluxo."),
              link("graph", "Dinic", "missing", ""),
            ],
          },
        ],
      },
      {
        id: "numerical",
        title: "Numérico",
        sections: [
          {
            title: "",
            entries: [link("numerical", "Simplex", "unconfirmed", "Maximização linear.")],
          },
        ],
      },
      {
        id: "strings",
        title: "Strings",
        sections: [
          {
            title: "",
            entries: [link("strings", "SuffixArray", "unknown", "Vetor de sufixos.")],
          },
        ],
      },
    ],
  };
  return { DATA: data };
});

vi.mock("../ref/kactl", () => ({ KACTL_DATA: DATA }));

beforeEach(() => {
  history.replaceState(null, "", "/");
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

const MIN_CUT = DATA.topics[0]?.sections[0]?.entries[0] as KactlLink;

const openAt = (hash: string) => {
  history.replaceState(null, "", `/${hash}`);
  render(<KactlScreen />);
};
const go = (hash: string) => {
  act(() => {
    history.replaceState(null, "", `/${hash}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
};

describe("KactlScreen link-only", () => {
  it("link-only entry shows the blurb and why the code is not here", () => {
    openAt("#kactl/graph/mincut");
    const page = screen.getByRole("article", { name: "MinCut" });
    expect(within(page).getByTestId("kactl-blurb").textContent).toBe(MIN_CUT.blurb);
    expect(within(page).getByTestId("kactl-link-only").textContent).toBe(
      "Código não publicado aqui: o arquivo não declara licença.",
    );
    expect(within(page).queryByTestId("kactl-code")).toBeNull();
    expect(within(page).queryByRole("button", { name: "copiar" })).toBeNull();
    expect(within(page).queryByTestId("kactl-permission")).toBeNull();
    expect(within(page).getByRole("link", { name: "ver no GitHub" }).getAttribute("href")).toBe(
      MIN_CUT.url,
    );

    go("#kactl/numerical/simplex");
    expect(screen.getByTestId("kactl-link-only").textContent).toBe(
      "Código não publicado aqui: o aviso que a licença exige não pôde ser conferido.",
    );
    go("#kactl/strings/suffixarray");
    expect(screen.getByTestId("kactl-link-only").textContent).toBe(
      "Código não publicado aqui: a licença do arquivo é desconhecida.",
    );
  });

  it("link-only row shows the só link badge and the blurb", () => {
    openAt("#kactl/graph");
    const row = screen.getByRole("link", { name: "MinCut" }).closest("li");
    expect(row?.textContent).toContain("só link");
    expect(row?.textContent).toContain(MIN_CUT.blurb);
  });

  it("row falls back to Portuguese note when entry summary is empty", () => {
    openAt("#kactl/graph");
    const row = screen.getByRole("link", { name: "Dinic" }).closest("li");
    expect(row?.textContent).toContain("Fluxo máximo em redes gerais");
  });
});
