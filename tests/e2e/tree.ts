// T79: the menu opens one group at a time, and a closed group is inert, so a
// test opens the group of an item before clicking its radio.
import type { Page } from "@playwright/test";

/** Clicks the tree radio named `name`, opening its group first when closed. */
export async function pickItem(page: Page, name: string): Promise<void> {
  const radio = page.getByRole("radio", { name, exact: true });
  const group = page.locator(".tree .tree-folder").filter({ has: radio });
  const button = group.locator("button.folder");
  if ((await button.getAttribute("aria-expanded")) === "false") await button.click();
  await radio.click();
}
