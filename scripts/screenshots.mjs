// Captures every menu item (and its main states) of the local build, on
// desktop (1440x900) and phone (390x844), into docs/attachments/telas/<date>/.
// File names: <itemId>-<state>-<desktop|mobile>.png. Usage:
//   npm run screenshots [-- --out <dir-name>]
// The same script serves to compare before and after each redesign task.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { preview } from "vite";

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

// [itemId, accessible name of the menu radio, states to capture after "menu"]
const ITEMS = [
  ["daily", "Treino do dia", []],
  ["arithmetic", "Aritmética", ["jogo"]],
  ["algebra", "Álgebra", ["jogo"]],
  ["factoring", "Fatoração", ["jogo"]],
  ["sums", "Somatórios", ["jogo"]],
  ["division", "Divisão inteira", ["jogo"]],
  ["estimation", "Estimativa", ["jogo"]],
  ["primes", "Primos", ["jogo"]],
  ["absolute", "Valor absoluto", ["jogo"]],
  ["review", "Revisar", []],
  ["data", "Dados", []],
  ["progress", "Evolução", []],
  ["typing", "Código", ["jogo"]],
  ["text", "Texto", ["jogo"]],
  ["typing-weak", "Pontos fracos", []],
  ["notebook", "Notebook", []],
  ["typing-learn", "Aprender (Digitação)", []],
  ["vim-learn", "Aprender", []],
  ["vim-motion", "Movimento", ["jogo"]],
  ["vim-edit", "Edição", ["jogo"]],
  ["gdb-learn", "Aprender (GDB)", []],
  ["gdb-commands", "Comandos", ["jogo"]],
  ["gdb-output", "Saída", ["jogo"]],
  ["gdb-session", "Sessão", ["jogo"]],
  ["shell-learn", "Aprender (Shell)", []],
  ["shell-commands", "Comandos (Shell)", ["jogo"]],
  ["regex-learn", "Aprender (Regex)", []],
  ["regex-practice", "Prática", ["jogo"]],
  ["compile-read", "Ler o erro", ["jogo"]],
  ["wa-hunt", "Caça ao WA", ["jogo"]],
  ["stl", "STL", ["jogo"]],
  ["icpc", "Placar", []],
  ["guide", "Guia", []],
  ["ref-cpp", "C++", []],
  ["ref-py", "Python", []],
  ["ref-lib", "Biblioteca", []],
  ["contests", "Contests", []],
];

const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const outArg = process.argv.indexOf("--out");
const dirName = outArg > -1 ? process.argv[outArg + 1] : date;
const outDir = join("docs", "attachments", "telas", dirName);
mkdirSync(outDir, { recursive: true });

execFileSync("npm", ["run", "build"], { stdio: "inherit" });
const server = await preview({ preview: { port: 4175, strictPort: true } });
const url = server.resolvedUrls?.local?.[0] ?? "http://localhost:4175/";
const browser = await chromium.launch();
const failures = [];

async function shoot(page, id, state, viewport) {
  await page.screenshot({ path: join(outDir, `${id}-${state}-${viewport}.png`) });
}

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      hasTouch: vp.name === "mobile",
    });
    const page = await context.newPage();
    // The home screen: what the app shows when it opens.
    await page.goto(url);
    await page.waitForTimeout(300);
    await shoot(page, "inicio", "menu", vp.name);
    for (const [id, name, states] of ITEMS) {
      try {
        await page.goto(url);
        if (vp.name === "mobile") {
          await page.getByRole("button", { name: "Menu" }).click({ timeout: 3000 });
        }
        const radio = page.getByRole("radio", { name, exact: true });
        if (vp.name === "mobile" && (await radio.count()) === 0) continue; // not offered on touch
        await radio.click({ timeout: 3000 });
        await page.waitForTimeout(300);
        await shoot(page, id, "menu", vp.name);
        for (const state of states) {
          // Most trainings start with the button; typing and Vim start on the first key.
          const start = page.getByRole("button", { name: "Começar" });
          if ((await start.count()) > 0) await start.click({ timeout: 3000 });
          else await page.keyboard.type("a");
          await page.waitForTimeout(300);
          await shoot(page, id, state, vp.name);
        }
      } catch (error) {
        failures.push(`${id} (${vp.name}): ${String(error).split("\n")[0]}`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}

console.log(`captures in ${outDir}`);
if (failures.length > 0) {
  console.warn(`${failures.length} capture(s) failed:\n${failures.join("\n")}`);
  process.exitCode = 1;
}
