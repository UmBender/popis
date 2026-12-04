// Drives the running popis app in headless Chromium. Starts its own Vite dev
// server, then runs one command per stdin line (see SKILL.md) and stops both.
import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { text } from "node:stream/consumers";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const shots = resolve(process.env.SHOTS ?? join(tmpdir(), "popis-shots"));
mkdirSync(shots, { recursive: true });

// Read the whole script first: the Vite server exits the process when stdin ends.
const script = await text(process.stdin);

const server = await createServer({ root, logLevel: "error", server: { port: 4600 } });
await server.listen();
const url = server.resolvedUrls?.local[0];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.setDefaultTimeout(10_000);

const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`${m.text()} ${m.location().url}`);
});

async function ready() {
  await page.getByTestId("shell-status").waitFor({ timeout: 60_000 });
  await page.waitForLoadState("networkidle");
}

const commands = {
  async goto(hash = "") {
    await page.goto(url + hash);
    await ready();
  },
  async reset() {
    await page.evaluate(() => localStorage.clear());
    await page.goto(url);
    await ready();
  },
  async size(width, height) {
    await page.setViewportSize({ width: Number(width), height: Number(height) });
  },
  // click <role> <accessible name, exact>
  async click(role, ...name) {
    await page.getByRole(role, { name: name.join(" "), exact: true }).click();
  },
  async press(key) {
    await page.keyboard.press(key);
  },
  async type(...text) {
    await page.keyboard.type(text.join(" "), { delay: 20 });
  },
  async wait(ms) {
    await page.waitForTimeout(Number(ms));
  },
  async ss(name) {
    await page.waitForTimeout(300);
    const path = join(shots, `${name}.png`);
    await page.screenshot({ path });
    console.log(path);
  },
  async text(selector = "body") {
    console.log(await page.locator(selector).first().innerText());
  },
  async eval(...js) {
    console.log(JSON.stringify(await page.evaluate(js.join(" "))));
  },
};

let failed = false;
try {
  await commands.goto();
  for (const raw of script.split("\n")) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const [name, ...args] = line.split(/\s+/);
    console.log(`> ${line}`);
    if (!Object.hasOwn(commands, name)) throw new Error(`unknown command: ${name}`);
    await commands[name](...args);
  }
} catch (error) {
  failed = true;
  console.error(error.message);
  await page.screenshot({ path: join(shots, "failure.png") });
  console.error(join(shots, "failure.png"));
} finally {
  console.log(`page errors: ${JSON.stringify(errors)}`);
  await browser.close();
  await server.close();
}
process.exit(failed || errors.length > 0 ? 1 : 0);
