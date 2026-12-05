import { expect, test } from "@playwright/test";

// T88 AC-1: on a computer (1280x720), two columns without scrolling:
// Next training (larger) over Week summary on the left, Upcoming contests full-height on the right.

const NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
const DAY = 86_400_000;
const HOUR = 3_600_000;

test("home fills 1280x720 in two hierarchical columns without scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Início" })).toBeVisible();

  const next = await page.getByRole("region", { name: "Próximo treino" }).boundingBox();
  const week = await page.getByRole("region", { name: "Resumo da semana" }).boundingBox();
  const contests = await page.getByRole("region", { name: "Próximos contests" }).boundingBox();
  if (!next || !week || !contests) throw new Error("missing home region box");

  // Left column: Próximo treino (larger) above Resumo da semana.
  expect(Math.abs(week.x - next.x), "left column aligned").toBeLessThan(2);
  expect(Math.abs(week.width - next.width), "left column equal width").toBeLessThan(2);
  expect(week.y, "week below next").toBeGreaterThanOrEqual(next.y + next.height - 1);
  expect(next.height, "next training larger than week summary").toBeGreaterThan(week.height);

  // Right column: Próximos contests spans both rows.
  expect(contests.x, "contests to the right of left column").toBeGreaterThanOrEqual(
    next.x + next.width - 1,
  );
  expect(Math.abs(contests.y - next.y), "contests top aligned with next").toBeLessThan(2);
  expect(contests.y + contests.height, "contests reaches bottom of week").toBeGreaterThanOrEqual(
    week.y + week.height - 2,
  );

  for (const [label, box] of [
    ["Próximo treino", next],
    ["Resumo da semana", week],
    ["Próximos contests", contests],
  ] as const) {
    expect(box.y + box.height, `${label} above 720px`).toBeLessThanOrEqual(720);
  }

  // Fills the window: the home reaches the bottom of the panel.
  const main = await page.locator("main.home").boundingBox();
  expect(main).not.toBeNull();
  expect((main?.y ?? 0) + (main?.height ?? 0)).toBeGreaterThan(720 - 64);

  const { scrollW, clientW, scrollH, clientH } = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    clientW: document.documentElement.clientWidth,
    scrollH: document.documentElement.scrollHeight,
    clientH: document.documentElement.clientHeight,
  }));
  expect(scrollW, "no horizontal scroll").toBeLessThanOrEqual(clientW);
  expect(scrollH, "no vertical scroll").toBeLessThanOrEqual(clientH);
});

test("home fits 1280x720 with 4 daily blocks and 6 long-named contests without card scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.clock.setFixedTime(NOW);

  // Seed 3 weak KCs plus 1 due review card so buildDailyPlan generates 4 blocks.
  const events = ["division.floor", "estimation.complexity", "sums.sum"].flatMap((kc, k) =>
    Array.from({ length: 6 }, (_, i) => [
      NOW - DAY,
      "calc",
      kc.split(".")[0],
      kc,
      0,
      1500,
      { seed: k * 20 + i + 1, i },
    ]),
  );
  const reviewCards = [
    {
      id: "arithmetic.add#1",
      kind: "calc",
      item: { mode: "arithmetic", seed: 1, params: {} },
      skill: "arithmetic.add",
      prompt: "1 + 1",
      card: {
        stability: 1,
        difficulty: 5,
        dueAt: NOW - HOUR,
        lastReviewAt: null,
        reps: 0,
        lapses: 0,
      },
    },
  ];
  await page.addInitScript(
    ({ evRaw, revRaw }) => {
      localStorage.setItem("popis.events.v1", evRaw);
      localStorage.setItem("popis.review-cards.v1", revRaw);
    },
    { evRaw: JSON.stringify(events), revRaw: JSON.stringify(reviewCards) },
  );

  const snapshot = {
    generatedAt: NOW - 10 * 60_000,
    contests: Array.from({ length: 6 }, (_, i) => ({
      site: ["codeforces", "atcoder", "leetcode", "codechef", "codeforces", "atcoder"][i],
      id: String(i + 1),
      name: `Very Long Contest Name Number ${String(i + 1)} That Must Truncate Cleanly On One Line`,
      url: `https://example.invalid/${String(i + 1)}`,
      startMs: i === 0 ? NOW - HOUR / 2 : NOW + i * 10 * HOUR,
      durationMs: 2 * HOUR,
    })),
    errors: [],
  };
  await page.route("**/contests.json", (route) => route.fulfill({ json: snapshot }));

  await page.goto("/");
  await expect(page.getByTestId("home-next-blocks").locator("li")).toHaveCount(4);
  await expect(page.getByTestId("home-contest")).toHaveCount(6);

  const overflowing = await page.evaluate(() =>
    [...document.querySelectorAll(".shell-main, main.home, main.home .card")]
      .filter((el) => el.scrollHeight > el.clientHeight)
      .map((el) => `${el.className}: ${el.scrollHeight} > ${el.clientHeight}`),
  );
  expect(overflowing, "no internal scrolling on desktop").toEqual([]);
});
