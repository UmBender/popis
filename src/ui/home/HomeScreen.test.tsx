// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../../core/clock";
import type { ContestsSnapshot } from "../../contests/model";
import { appendDailySession } from "../../storage/adaptive";
import { recordEvents } from "../../storage/events";
import { memoryStore, type KeyValueStore } from "../../storage/history";
import { saveTypingLearn } from "../../storage/typing-learn";
import { curriculum } from "../../typing/learn/curriculum";
import { HomeScreen } from "./HomeScreen";

const NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
const DAY = 86_400_000;
const HOUR = 3_600_000;
const MIN = 60_000;

let clock: ManualClock;

beforeEach(() => {
  clock = manualClock(NOW);
});

afterEach(() => {
  vi.restoreAllMocks();
});

function emptyFetch(): typeof fetch {
  return vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify({ generatedAt: NOW, contests: [], errors: [] }), { status: 200 }),
    ),
  );
}

function snapshotFetch(snapshot: ContestsSnapshot): typeof fetch {
  return vi.fn<typeof fetch>(() =>
    Promise.resolve(
      new Response(JSON.stringify(snapshot), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
}

async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function seedWeakEvents(
  store: KeyValueStore,
  at: number,
  okCount: number,
  total: number,
  kc = "division.floor",
  config = "division",
) {
  recordEvents(
    store,
    Array.from({ length: total }, (_, i) => ({
      at,
      drill: "calc" as const,
      config,
      kc,
      ok: i < okCount,
      timeMs: 1500,
      extra: { seed: i + 1, i },
    })),
    at,
  );
}

describe("HomeScreen (T88)", () => {
  it("renders pending daily plan with large title, reason, read-only blocks with first highlighted, and Começar", () => {
    const store = memoryStore();
    const onStart = vi.fn();
    render(
      <HomeScreen
        store={store}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={onStart}
        onAgenda={vi.fn()}
      />,
    );

    const card = screen.getByRole("region", { name: "Próximo treino" });
    const title = card.querySelector(".home-next-title");
    expect(title?.textContent).toBe("Aritmética");
    expect(screen.getByTestId("home-next-reason").textContent?.length).toBeGreaterThan(0);

    const list = screen.getByTestId("home-next-blocks");
    expect(list.tagName).toBe("OL");
    expect(list.classList.contains("home-blocks")).toBe(true);
    expect(within(list).queryAllByRole("button")).toEqual([]);
    expect(within(list).queryAllByRole("link")).toEqual([]);

    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]?.classList.contains("first")).toBe(true);
    expect(items[1]?.classList.contains("first")).toBe(false);
    expect(items[2]?.classList.contains("first")).toBe(false);
    expect(items[0]?.querySelector(".num")?.textContent).toBe("1");
    expect(items[0]?.textContent).toContain("Aritmética");
    expect(items[0]?.querySelector(".dur")?.textContent).toBe("2 min");

    const startBtn = within(card).getByRole("button", { name: "Começar" });
    expect(startBtn.classList.contains("primary")).toBe(true);
    expect(startBtn.classList.contains("home-start")).toBe(true);
    expect(screen.getByTestId("home-next-duration").textContent).toBe("6 min");

    fireEvent.click(startBtn);
    expect(onStart).toHaveBeenCalledTimes(1);
    expect(onStart.mock.calls[0]?.[0]).toMatchObject({ kind: "daily" });
  });

  it("renders completed daily plan with ✓ blocks and Repetir button when today's session has blocks", () => {
    const store = memoryStore();
    appendDailySession(store, {
      finishedAt: NOW - 20 * MIN,
      week: "2026-W48",
      mode: "interleaved",
      accuracy: 0.9,
      hitsPerMin: 20,
      itemsCompleted: 12,
      blocks: [
        { title: "Aritmética", durationMin: 2 },
        { title: "Estimativa", durationMin: 3 },
      ],
    });

    render(
      <HomeScreen
        store={store}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={vi.fn()}
        onAgenda={vi.fn()}
      />,
    );

    const card = screen.getByRole("region", { name: "Próximo treino" });
    const title = card.querySelector(".home-next-title");
    expect(title?.textContent).toBe("✓ Treino do dia concluído");
    expect(title?.classList.contains("ok-line")).toBe(true);
    expect(screen.getByTestId("home-next-reason").textContent).toBe(
      "Repita o último treino: Aritmética.",
    );

    const list = screen.getByTestId("home-next-blocks");
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]?.classList.contains("done")).toBe(true);
    expect(items[0]?.querySelector(".num")?.textContent).toBe("✓");
    expect(items[0]?.textContent).toContain("Aritmética");
    expect(items[0]?.querySelector(".dur")?.textContent).toBe("2 min");
    expect(items[1]?.classList.contains("done")).toBe(true);
    expect(items[1]?.querySelector(".dur")?.textContent).toBe("3 min");

    const repeatBtn = within(card).getByRole("button", { name: "Repetir Aritmética" });
    expect(repeatBtn.classList.contains("ghost")).toBe(true);
    expect(repeatBtn.classList.contains("home-start")).toBe(true);
    expect(screen.getByTestId("home-next-duration").textContent).toBe("2 min");
  });

  it("omits block list when today's completed session is a legacy record without blocks", () => {
    const store = memoryStore();
    appendDailySession(store, {
      finishedAt: NOW - 20 * MIN,
      week: "2026-W48",
      mode: "interleaved",
      accuracy: 0.9,
      hitsPerMin: 20,
      itemsCompleted: 12,
    });

    render(
      <HomeScreen
        store={store}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="factoring"
        durationS={180}
        onStart={vi.fn()}
        onAgenda={vi.fn()}
      />,
    );

    const card = screen.getByRole("region", { name: "Próximo treino" });
    expect(card.querySelector(".home-next-title")?.textContent).toBe("✓ Treino do dia concluído");
    expect(screen.getByTestId("home-next-reason").textContent).toBe(
      "Repita o último treino: Fatoração.",
    );
    expect(screen.queryByTestId("home-next-blocks")).toBeNull();
    expect(within(card).getByRole("button", { name: "Repetir Fatoração" })).toBeTruthy();
    expect(screen.getByTestId("home-next-duration").textContent).toBe("3 min");
  });

  it("renders 7 day marks, neutral texts when empty, and weakest skill tags", () => {
    const emptyStore = memoryStore();
    const { unmount } = render(
      <HomeScreen
        store={emptyStore}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={vi.fn()}
        onAgenda={vi.fn()}
      />,
    );

    const marksEmpty = screen.getByTestId("home-days-marks");
    expect(marksEmpty.classList.contains("home-days-strip")).toBe(true);
    expect(marksEmpty.getAttribute("aria-label")).toBe("0 de 7 dias com treino");
    expect(marksEmpty.querySelectorAll(".home-day")).toHaveLength(7);
    expect(marksEmpty.querySelectorAll(".home-day.on")).toHaveLength(0);
    expect(screen.getByTestId("home-days").textContent).toBe("0/7 dias");
    expect(screen.getByTestId("home-trend").textContent).toBe(
      "Sem dados para comparar com a semana anterior",
    );
    expect(screen.getByTestId("home-weakest").textContent).toBe("Mais fracas: poucos dados ainda");
    unmount();

    const store = memoryStore();
    seedWeakEvents(store, NOW - DAY, 1, 5, "division.floor", "division");
    seedWeakEvents(store, NOW - 3 * DAY, 3, 5, "estimation.complexity", "estimation");
    render(
      <HomeScreen
        store={store}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={vi.fn()}
        onAgenda={vi.fn()}
      />,
    );

    const marks = screen.getByTestId("home-days-marks");
    expect(marks.getAttribute("aria-label")).toBe("2 de 7 dias com treino");
    expect(marks.querySelectorAll(".home-day")).toHaveLength(7);
    expect(marks.querySelectorAll(".home-day.on")).toHaveLength(2);
    expect(screen.getByTestId("home-days").textContent).toBe("2/7 dias");

    const weakest = screen.getByTestId("home-weakest");
    expect(weakest.classList.contains("home-tags")).toBe(true);
    expect(weakest.querySelectorAll("em").length).toBeGreaterThanOrEqual(2);
  });

  it("renders positive, negative and zero trends with corresponding data-tone", () => {
    const scenarios = [
      { currentOk: 5, prevOk: 3, tone: "positive", label: "+40%" },
      { currentOk: 2, prevOk: 4, tone: "negative", label: "-40%" },
      { currentOk: 3, prevOk: 3, tone: "neutral", label: "0%" },
    ] as const;

    for (const scenario of scenarios) {
      const store = memoryStore();
      seedWeakEvents(store, NOW - DAY, scenario.currentOk, 5);
      seedWeakEvents(store, NOW - 9 * DAY, scenario.prevOk, 5);
      const { unmount } = render(
        <HomeScreen
          store={store}
          clock={clock}
          fetchData={emptyFetch()}
          lastMode="arithmetic"
          durationS={120}
          onStart={vi.fn()}
          onAgenda={vi.fn()}
        />,
      );
      const trend = screen.getByTestId("home-trend");
      const valueEl = trend.querySelector("[data-tone]");
      expect(valueEl?.getAttribute("data-tone")).toBe(scenario.tone);
      expect(valueEl?.textContent).toBe(scenario.label);
      expect(trend.textContent).toContain("vs. semana anterior");
      unmount();
    }
  });

  it("renders contests as 3-line link cards with site tokens", async () => {
    const snapshot: ContestsSnapshot = {
      generatedAt: NOW - 10 * MIN,
      contests: [
        {
          site: "codeforces",
          id: "cf-1",
          name: "Codeforces Round 1138",
          url: "https://codeforces.com/contests/1138",
          startMs: NOW - 30 * MIN,
          durationMs: 2 * HOUR,
        },
        {
          site: "atcoder",
          id: "abc-487",
          name: "AtCoder Beginner Contest 487",
          url: "https://atcoder.jp/contests/abc487",
          startMs: NOW + 5 * HOUR,
          durationMs: 100 * MIN,
        },
        {
          site: "codechef",
          id: "cc-215",
          name: "Starters 215",
          url: "https://www.codechef.com/START215",
          startMs: NOW + 28 * HOUR,
          durationMs: 2 * HOUR,
        },
        {
          site: "leetcode",
          id: "lc-479",
          name: "Weekly Contest 479",
          url: "https://leetcode.com/contest/weekly-contest-479",
          startMs: NOW + 52 * HOUR,
          durationMs: 90 * MIN,
        },
      ],
      errors: [],
    };

    render(
      <HomeScreen
        store={memoryStore()}
        clock={clock}
        fetchData={snapshotFetch(snapshot)}
        lastMode="arithmetic"
        durationS={120}
        onStart={vi.fn()}
        onAgenda={vi.fn()}
      />,
    );
    await flush();

    const cards = screen.getAllByTestId("home-contest");
    expect(cards).toHaveLength(4);
    expect(cards.map((el) => el.getAttribute("data-site"))).toEqual([
      "codeforces",
      "atcoder",
      "codechef",
      "leetcode",
    ]);

    const first = cards[0]!;
    expect(first.tagName).toBe("A");
    expect(first.classList.contains("contest-card")).toBe(true);
    expect(first.getAttribute("href")).toBe("https://codeforces.com/contests/1138");
    expect(first.getAttribute("target")).toBe("_blank");
    expect(first.getAttribute("rel")).toBe("noopener noreferrer");
    expect(first.querySelector(".site")?.textContent).toBe("Codeforces");
    expect(first.querySelector(".left")?.textContent).toBe("em andamento");
    expect(first.querySelector(".name")?.textContent).toBe("Codeforces Round 1138");
    expect(first.querySelector(".name")?.getAttribute("title")).toBe("Codeforces Round 1138");
    expect(first.querySelector(".when")?.textContent).toMatch(/\d{2}\/\d{2} \d{2}:\d{2}$/);

    const leetcode = cards[3]!;
    expect(leetcode.querySelector(".site")?.textContent).toBe("LeetCode");
    expect(leetcode.querySelector(".left")?.textContent).toMatch(/^começa em /);

    const css = readFileSync("src/ui/common/ContestCard.css", "utf8");
    expect(css).toMatch(
      /\.contest-card\[data-site="codeforces"\]\s*\{\s*--site:\s*var\(--accent\);/,
    );
    expect(css).toMatch(/\.contest-card\[data-site="atcoder"\]\s*\{\s*--site:\s*var\(--correct\);/);
    expect(css).toMatch(
      /\.contest-card\[data-site="codechef"\]\s*\{\s*--site:\s*var\(--warning\);/,
    );
    expect(css).toMatch(
      /\.contest-card\[data-site="leetcode"\]\s*\{\s*--site:\s*var\(--site-leetcode\);/,
    );
  });
});

describe("HomeScreen typing path (T118)", () => {
  it("home suggests the next path unit after a unit closes", () => {
    const store = memoryStore();
    const units = curriculum("abnt2");
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: units[0]!.lessons.map((l) => l.id), us: [] },
    });
    const onStart = vi.fn();
    render(
      <HomeScreen
        store={store}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={onStart}
        onAgenda={vi.fn()}
      />,
    );
    const card = screen.getByRole("region", { name: "Próximo treino" });
    expect(card.querySelector(".home-next-title")?.textContent).toBe(`Trilha: ${units[1]!.title}`);
    fireEvent.click(within(card).getByRole("button", { name: "Começar" }));
    expect(onStart.mock.calls[0]?.[0]).toMatchObject({ kind: "path" });
  });

  it("home keeps the daily training before the path has a closed unit", () => {
    const onStart = vi.fn();
    render(
      <HomeScreen
        store={memoryStore()}
        clock={clock}
        fetchData={emptyFetch()}
        lastMode="arithmetic"
        durationS={120}
        onStart={onStart}
        onAgenda={vi.fn()}
      />,
    );
    const card = screen.getByRole("region", { name: "Próximo treino" });
    expect(card.querySelector(".home-next-title")?.textContent).toBe("Aritmética");
  });
});
