import { expect, test } from "@playwright/test";
import { deflateRawSync } from "node:zlib";
import { pickItem } from "./tree";

/** `#perfil=v1.…` built without the app's code, as the CLI prints it. */
function fragment(data: Record<string, unknown>, takenAt: number): string {
  const profile = { app: "popis", kind: "profile", version: 1, takenAt, data };
  const packed = deflateRawSync(Buffer.from(JSON.stringify(profile), "utf8"));
  return `#perfil=v1.${packed.toString("base64url")}`;
}

test("opening a profile link shows the stored typing target pace", async ({ page }) => {
  const hash = fragment(
    {
      "popis.typing-settings": ["python"],
      "popis.typing-pace": { version: 1, enabled: true, targets: { "code:python": 87 } },
    },
    Date.UTC(2026, 10, 27, 12),
  );

  await page.goto(`/${hash}`);

  await expect(page.getByTestId("profile-guest-banner")).toContainText(
    "Perfil de 27/11/2026: usando métricas de outro computador. Nada será salvo aqui.",
  );
  expect(page.url()).not.toContain("perfil=");
  await pickItem(page, "Código");
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByTestId("pace-target")).toHaveText("87 WPM");
  expect(await page.evaluate(() => window.localStorage.getItem("popis.typing-pace"))).toBeNull();

  await page.reload();

  await expect(page.getByTestId("profile-guest-banner")).toHaveCount(0);
  await pickItem(page, "Código");
  await page.getByRole("button", { name: "Começar" }).click();
  await expect(page.getByTestId("pace-target")).not.toHaveText("87 WPM");
});
