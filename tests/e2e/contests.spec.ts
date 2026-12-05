import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { pickItem } from "./tree";

// T38 AC-6/AC-7: Agenda > Contests on desktop and mobile with mocked contests.json.

const NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
const MIN_TOUCH_PX = 44;

const MOCK_SNAPSHOT = {
  generatedAt: NOW - 20 * 60_000,
  contests: [
    {
      site: "codeforces",
      id: "2292",
      name: "Codeforces Round 1138 (Div. 3)",
      url: "https://codeforces.com/contests/2292",
      startMs: NOW - 30 * 60_000,
      durationMs: 2 * 3_600_000,
    },
    {
      site: "atcoder",
      id: "abc486",
      name: "AtCoder Beginner Contest 486",
      url: "https://atcoder.jp/contests/abc486",
      startMs: NOW + 2 * 86_400_000 + 3 * 3_600_000,
      durationMs: 100 * 60_000,
    },
    {
      site: "leetcode",
      id: "weekly-contest-530",
      name: "Weekly Contest 530",
      url: "https://leetcode.com/contest/weekly-contest-530",
      startMs: NOW + 3 * 86_400_000,
      durationMs: 90 * 60_000,
    },
  ],
  errors: [{ site: "codechef", message: "HTTP 503" }],
};

async function expectNoHorizontalScroll(page: Page, where: string) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll, `horizontal scroll on ${where}`).toBeLessThanOrEqual(client);
}

async function expectTouchTargets(targets: Locator, where: string) {
  for (const target of await targets.all()) {
    if (!(await target.isVisible())) continue;
    const box = await target.boundingBox();
    const name = (await target.textContent())?.trim() ?? (await target.getAttribute("aria-label"));
    expect(box?.height ?? 0, `${where}: "${name ?? ""}" is too short`).toBeGreaterThanOrEqual(
      MIN_TOUCH_PX,
    );
  }
}

test("T38: open Contests from the Agenda folder, filter sites and download .ics", async ({
  page,
}) => {
  const mobile = test.info().project.name === "mobile";
  await page.clock.setFixedTime(NOW);
  await page.route("**/contests.json", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_SNAPSHOT),
    });
  });

  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Contests");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contests");
  await expect(page.getByText("atualizado há 20 min")).toBeVisible();
  await expect(page.getByText("CodeChef indisponível na última atualização")).toBeVisible();

  const running = page.getByRole("region", { name: "Acontecendo agora" });
  await expect(running.getByRole("link", { name: "Codeforces Round 1138 (Div. 3)" })).toBeVisible();
  await expect(running.getByText("termina em 1 h 30 min")).toBeVisible();

  await expect(page.getByRole("link", { name: "AtCoder Beginner Contest 486" })).toBeVisible();
  await expect(page.getByText("começa em 2 d 3 h")).toBeVisible();
  await expect(page.getByRole("link", { name: "Weekly Contest 530" })).toBeVisible();
  await expectNoHorizontalScroll(page, "contests");
  if (mobile) {
    await expectTouchTargets(
      page.locator(
        ".contests-side label, .contests-side button, .contest-card-actions a, .contest-card-actions button",
      ),
      "contests mobile",
    );
  }

  // Filter out AtCoder and verify persistence across reload.
  await page.getByRole("checkbox", { name: "AtCoder" }).uncheck();
  await expect(page.getByRole("link", { name: "AtCoder Beginner Contest 486" })).toBeHidden();

  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Baixar .ics", exact: true }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("contests.ics");
  const filePath = await download.path();
  expect(filePath).not.toBeNull();
  if (filePath !== null) {
    const ics = readFileSync(filePath, "utf8");
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("UID:codeforces-2292@popis");
    expect(ics).toContain("UID:leetcode-weekly-contest-530@popis");
    expect(ics).not.toContain("UID:atcoder-abc486@popis");
  }

  await page.reload();
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Contests");
  await expect(page.getByRole("checkbox", { name: "AtCoder" })).not.toBeChecked();
  await expect(page.getByRole("link", { name: "AtCoder Beginner Contest 486" })).toBeHidden();
  await expectNoHorizontalScroll(page, "contests after reload");
});

test("T89: desktop sidebar sits right of list and stays sticky while mobile puts 2x2 filters above list without horizontal scroll", async ({
  page,
}) => {
  const mobile = test.info().project.name === "mobile";
  if (mobile) await page.setViewportSize({ width: 390, height: 844 });

  const tallSnapshot = {
    generatedAt: NOW - 15 * 60_000,
    contests: Array.from({ length: 12 }, (_, i) => ({
      site: (["codeforces", "atcoder", "codechef", "leetcode"] as const)[i % 4]!,
      id: `c-${String(i)}`,
      name: `Contest ${String(i + 1)}`,
      url: `https://example.invalid/${String(i)}`,
      startMs: NOW + (i + 1) * 12 * 3_600_000,
      durationMs: 2 * 3_600_000,
    })),
    errors: [],
  };

  await page.clock.setFixedTime(NOW);
  await page.route("**/contests.json", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(tallSnapshot),
    });
  });

  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Contests");

  const title = page.locator('[data-panel="title"]');
  const sidebar = page.locator('.contests-side.card[data-panel="options"]');
  const area = page.locator('.contests-area[data-panel="area"]');
  await expect(sidebar).toBeVisible();
  await expect(area).toBeVisible();
  await expectNoHorizontalScroll(page, "contests T89");

  const titleBox = await title.boundingBox();
  const sideBox = await sidebar.boundingBox();
  const areaBox = await area.boundingBox();
  expect(titleBox).not.toBeNull();
  expect(sideBox).not.toBeNull();
  expect(areaBox).not.toBeNull();

  if (!mobile) {
    // Desktop: sidebar sits to the right of the list, under the full-width title.
    expect(sideBox!.x).toBeGreaterThanOrEqual(areaBox!.x + areaBox!.width - 1);
    expect(titleBox!.y + titleBox!.height).toBeLessThanOrEqual(
      Math.min(sideBox!.y, areaBox!.y) + 2,
    );
    expect(titleBox!.width).toBeGreaterThan(areaBox!.width);

    // Sticky sidebar stays pinned near the top while the list scrolls.
    const shellMain = page.locator(".shell-main");
    const mainBox = await shellMain.boundingBox();
    expect(mainBox).not.toBeNull();
    await shellMain.evaluate((el) => {
      el.scrollTop = 320;
    });
    const areaAfter = await area.boundingBox();
    const sideAfter = await sidebar.boundingBox();
    expect(areaBox!.y - areaAfter!.y).toBeGreaterThan(200);
    expect(sideAfter!.y).toBeGreaterThanOrEqual(mainBox!.y);
    expect(sideAfter!.y).toBeLessThanOrEqual(mainBox!.y + 40);
  } else {
    // Mobile: sidebar sits above the list with 2x2 filter grid, download and updated controls.
    expect(sideBox!.y + sideBox!.height).toBeLessThanOrEqual(areaBox!.y + 2);
    const filterCards = sidebar.locator("label.choice-card");
    await expect(filterCards).toHaveCount(4);
    const boxes = await Promise.all([0, 1, 2, 3].map((i) => filterCards.nth(i).boundingBox()));
    expect(boxes.every((b) => b !== null)).toBe(true);
    expect(Math.abs(boxes[0]!.y - boxes[1]!.y)).toBeLessThan(4);
    expect(boxes[1]!.x).toBeGreaterThan(boxes[0]!.x);
    expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y + boxes[0]!.height - 1);
    expect(Math.abs(boxes[2]!.y - boxes[3]!.y)).toBeLessThan(4);

    const downloadBox = await sidebar.getByRole("button", { name: "Baixar .ics" }).boundingBox();
    const updatedBox = await sidebar.getByText(/atualizado há/).boundingBox();
    expect(downloadBox!.y).toBeGreaterThan(boxes[3]!.y);
    expect(updatedBox!.y).toBeGreaterThan(downloadBox!.y);
  }
});

test("T89: clicking contest card links to contest while Google Agenda and .ics stay independent", async ({
  page,
}) => {
  const mobile = test.info().project.name === "mobile";
  await page.clock.setFixedTime(NOW);
  await page.route("**/contests.json", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_SNAPSHOT),
    });
  });
  await page
    .context()
    .route("https://codeforces.com/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body>cf</body></html>",
      }),
    );
  await page
    .context()
    .route("https://calendar.google.com/**", (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/html",
        body: "<html><body>cal</body></html>",
      }),
    );

  await page.goto("./");
  if (mobile) await page.getByRole("button", { name: "Menu" }).click();
  await pickItem(page, "Contests");

  const card = page.locator(".contest-card.contest-card-rich").first();
  await expect(card).toBeVisible();

  // Clicking non-anchor card text (.when) opens the contest via stretched .name::after link.
  // force: true is required because .name::after intercepts pointer events over .when by design.
  const [contestPopup] = await Promise.all([
    page.waitForEvent("popup"),
    card.locator(".when").click({ force: true }),
  ]);
  expect(contestPopup.url()).toBe("https://codeforces.com/contests/2292");
  await contestPopup.close();

  // Clicking Google Agenda opens Google Calendar, not the contest URL.
  const [calPopup] = await Promise.all([
    page.waitForEvent("popup"),
    card.locator(".contest-card-actions").getByRole("link", { name: "Google Agenda" }).click(),
  ]);
  expect(calPopup.url()).toContain("https://calendar.google.com/calendar/render");
  await calPopup.close();

  // Clicking .ics downloads the file without opening a contest popup.
  let popupOpened = false;
  const onPopup = () => {
    popupOpened = true;
  };
  page.on("popup", onPopup);
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    card
      .locator(".contest-card-actions")
      .getByRole("button", { name: "Baixar .ics de Codeforces Round 1138 (Div. 3)" })
      .click(),
  ]);
  page.off("popup", onPopup);
  expect(download.suggestedFilename()).toBe("codeforces-2292.ics");
  expect(popupOpened).toBe(false);
});
