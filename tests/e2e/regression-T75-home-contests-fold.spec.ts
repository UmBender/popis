// At 1280x720, with one running contest and five upcoming ones whose long names
// wrap, the "Ver agenda" button ended up behind the status bar; the whole home
// should fit the window, with nothing left to scroll to (T75 AC-5).
import { expect, test } from "@playwright/test";

const NOW = Date.UTC(2026, 10, 26, 12, 0, 0);
const HOUR = 3_600_000;

const contest = (site: string, id: string, name: string, startMs: number) => ({
  site,
  id,
  name,
  url: `https://example.invalid/${id}`,
  startMs,
  durationMs: 2 * HOUR,
});

const SNAPSHOT = {
  generatedAt: NOW - 20 * 60_000,
  contests: [
    contest(
      "codeforces",
      "1",
      "Codeforces Round 1138 (Div. 1 + Div. 2, based on VK Cup 2026 Final Round)",
      NOW - HOUR / 2,
    ),
    contest(
      "codeforces",
      "2",
      "Educational Codeforces Round 197 (Rated for Div. 2) and open for Div. 1",
      NOW + 5 * HOUR,
    ),
    contest(
      "atcoder",
      "3",
      "AtCoder Regular Contest 231 (Div. 2) sponsored by a company with a long name",
      NOW + 30 * HOUR,
    ),
    contest(
      "leetcode",
      "4",
      "LeetCode Biweekly Contest 190 celebrating the anniversary of the platform",
      NOW + 54 * HOUR,
    ),
    contest(
      "codechef",
      "5",
      "CodeChef Starters 250 (Rated till 6 stars) in collaboration with a university",
      NOW + 78 * HOUR,
    ),
    contest(
      "codeforces",
      "6",
      "Codeforces Global Round 41, supported by a sponsor whose name never ends",
      NOW + 102 * HOUR,
    ),
  ],
  errors: [],
};

test.describe("regression T75 home-contests-fold", () => {
  test.use({ viewport: { width: 1280, height: 720 } });

  test("home with six long contest names fits above the status bar", async ({ page }) => {
    await page.clock.setFixedTime(NOW);
    await page.route("**/contests.json", (route) => route.fulfill({ json: SNAPSHOT }));

    await page.goto("/");
    await expect(page.getByTestId("home-contest")).toHaveCount(6);

    const bar = await page.getByTestId("shell-status").boundingBox();
    const button = await page.getByRole("button", { name: "Ver agenda" }).boundingBox();
    if (!bar || !button) throw new Error("missing status bar or agenda button");
    expect(button.y + button.height, "Ver agenda above the status bar").toBeLessThanOrEqual(bar.y);

    const overflowing = await page.evaluate(() =>
      [...document.querySelectorAll(".shell-main, main.home, main.home .card")]
        .filter((el) => el.scrollHeight > el.clientHeight)
        .map((el) => `${el.className}: ${el.scrollHeight} > ${el.clientHeight}`),
    );
    expect(overflowing, "nothing to scroll to").toEqual([]);
  });
});
