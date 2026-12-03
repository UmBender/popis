import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { folderOf, ITEMS } from "../src/ui/shell/sections";
import { read, ROOT } from "./source-files";

// Structure of the screens map, the screenshot script, the redesign proposal
// and its prototypes (T59). The content is reviewed by the owner; the format
// read here is fixed by the "Contrato dos testes" section of the task note.

const MAP = "docs/architecture/Telas.md";
const PROPOSAL = "docs/proposals/Reformulação das telas.md";
const THEME = "docs/architecture/Theme.md";
const SCRIPT = "scripts/screenshots.mjs";
const PROTOTYPES = "docs/proposals/telas";

const MAP_HEADER = ["Item", "Pasta", "Componente", "Estados", "Toque", "Captura"];

const PROPOSAL_SECTIONS = [
  "Limits every idea is measured against",
  "How the ideas are scored",
  "Diagnóstico",
  "Accepted requirements",
  "Ranking",
  "Recommended short list",
  "Decisions for the owner",
  "Ideas",
];

const DIAGNOSIS_GROUPS = ["home", "density", "consistency", "navigation", "lessons"];
const DIAGNOSIS_FIELDS = ["Grupo", "Tela", "Captura", "Medida"];

const IDEA_GROUPS = ["home", "navigation", "density", "design-system", "lessons", "identity"];
const IDEA_FIELDS = ["Group", "Value", "Problem", "Size", "Risk"];

const RANKING_HEADER = ["#", "Idea", "Value", "Size", "Risk", "Cost", "Score", "Verdict"];
const SIZE_COST: Record<string, number> = { S: 1, M: 2, L: 4 };
const RISK_COST: Record<string, number> = { low: 0, medium: 1, high: 2 };

const SHORT_LIST_HEADER = ["Task", "Ideias", "Requisitos", "Testes"];

const REQUIREMENTS = [
  "R1 Tela inicial",
  "R2 Rodada limpa",
  "R3 Aulas em três etapas",
  "R4 Telas de configuração coerentes",
  "R5 Celular",
  "R6 Refatoração de src/ui e CSS",
];
const REQUIREMENT_FIELDS = ["Como", "Task", "Teste"];

const OWNER_DECISION_TERMS = ["direção a", "direção b", "fonte", "pastas", "tokens", "ordem"];

const DIRECTIONS = ["a", "b"];
const PROTOTYPE_FILES = [
  "inicio.html",
  "inicio-celular.html",
  "menu.html",
  "treino.html",
  "aula.html",
  "configuracao.html",
  "style.css",
];

const TEST_FILE = /`[^`\s]+\.(test|spec)\.tsx?`/;
const CAPTURE_LINK = /\]\((\.\.\/attachments\/telas\/[^)\s]+\.png)\)/g;
const DESKTOP_LINK = /\[desktop\]\(\.\.\/attachments\/telas\/\d{4}-\d{2}-\d{2}\/[^)\s/]+\.png\)/;

interface Block {
  title: string;
  text: string;
}

interface Note {
  path: string;
  frontmatter: string;
  body: string;
}

function loadNote(path: string): Note {
  if (!existsSync(join(ROOT, path))) throw new Error(`note not found: ${path}`);
  const text = read(path);
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(text);
  if (!match) return { path, frontmatter: "", body: text };
  return { path, frontmatter: match[1] ?? "", body: match[2] ?? "" };
}

/** The headings of exactly this level, each with the text up to the next one. */
function headingBlocks(text: string, level: 2 | 3): Block[] {
  const parts = text.split(new RegExp(`^${"#".repeat(level)} (.+)$`, "m"));
  const blocks: Block[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    blocks.push({ title: (parts[i] ?? "").trim(), text: parts[i + 1] ?? "" });
  }
  return blocks;
}

/** The text under `## title`, up to the next `## ` heading. */
function section(note: Note, title: string): string {
  const found = headingBlocks(note.body, 2).find((block) => block.title === title);
  if (!found) throw new Error(`${note.path}: missing section "## ${title}"`);
  return found.text;
}

/** The `### ` blocks of a section whose title starts with `<prefix><n> `. */
function idBlocks(text: string, prefix: string): Block[] {
  return headingBlocks(text, 3).filter((block) =>
    new RegExp(`^${prefix}\\d+\\b`).test(block.title),
  );
}

function blockId(block: Block): string {
  return /^([A-Z]\d+)\b/.exec(block.title)?.[1] ?? "";
}

/** The `- **Name** — text` fields of a block, indented continuation lines joined. */
function fields(block: Block): Map<string, string> {
  const found = new Map<string, string>();
  let current: string | undefined;
  for (const line of block.text.split("\n")) {
    const match = /^- \*\*(.+?)\*\* — (.*)$/.exec(line);
    if (match) {
      current = match[1] ?? "";
      found.set(current, (match[2] ?? "").trim());
    } else if (current !== undefined && /^\s+\S/.test(line)) {
      found.set(current, `${found.get(current) ?? ""} ${line.trim()}`);
    } else {
      current = undefined;
    }
  }
  return found;
}

/** Fails unless every block has a non-empty value for each named field. */
function expectFields(path: string, blocks: Block[], names: string[]): void {
  const missing = blocks.flatMap((block) => {
    const values = fields(block);
    return names
      .filter((name) => (values.get(name) ?? "").length === 0)
      .map((name) => `${block.title}: ${name}`);
  });
  expect(missing, `${path}: blocks with a missing field`).toEqual([]);
}

/** The rows of the Markdown tables in `text`, header first, separators dropped. */
function tableRows(text: string): string[][] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells) => !cells.every((cell) => /^:?-+:?$/.test(cell)));
}

/** The body rows of the table in `text` whose header is exactly `header`. */
function table(path: string, text: string, header: string[]): string[][] {
  const rows = tableRows(text);
  expect(rows[0], `${path}: table header`).toEqual(header);
  const body = rows.slice(1);
  expect(body.length, `${path}: table has no rows`).toBeGreaterThan(0);
  return body;
}

function ids(text: string, prefix: string): string[] {
  return [...text.matchAll(new RegExp(`\\b${prefix}\\d+\\b`, "g"))].map((m) => m[0]);
}

function duplicates(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

function mapRows(): string[][] {
  const note = loadNote(MAP);
  return table(MAP, section(note, "Telas"), MAP_HEADER);
}

function rowItemId(row: string[]): string {
  return /^`([^`]+)`$/.exec(row[0] ?? "")?.[1] ?? "";
}

function ideas(): Block[] {
  const blocks = idBlocks(section(loadNote(PROPOSAL), "Ideas"), "U");
  expect(blocks.length, `${PROPOSAL}: "## Ideas" has no ### U<n> blocks`).toBeGreaterThan(0);
  return blocks;
}

function diagnosis(): Block[] {
  const blocks = idBlocks(section(loadNote(PROPOSAL), "Diagnóstico"), "D");
  expect(blocks.length, `${PROPOSAL}: "## Diagnóstico" has no ### D<n> blocks`).toBeGreaterThan(0);
  return blocks;
}

function shortListRows(): string[][] {
  return table(PROPOSAL, section(loadNote(PROPOSAL), "Recommended short list"), SHORT_LIST_HEADER);
}

function requirements(): Block[] {
  return headingBlocks(section(loadNote(PROPOSAL), "Accepted requirements"), 3);
}

/** Every `#rgb`/`#rrggbb` of the source palette in Theme.md, lowercase. */
function sourcePalette(): Set<string> {
  const text = section(loadNote(THEME), "Paleta de origem (referência)");
  return new Set([...text.matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase()));
}

function expandHex(hex: string): string {
  const digits = hex.slice(1).toLowerCase();
  return digits.length === 3 ? `#${[...digits].map((d) => d + d).join("")}` : `#${digits}`;
}

describe("screens map", () => {
  it("screens map lists every menu item", () => {
    const rows = mapRows();
    const listed = rows.map(rowItemId);
    const expected = ITEMS.map((item) => item.id);

    expect(duplicates(listed), `${MAP}: items listed twice`).toEqual([]);
    expect([...listed].sort(), `${MAP}: Item column vs ITEMS`).toEqual([...expected].sort());

    for (const row of rows) {
      const item = ITEMS.find((candidate) => candidate.id === rowItemId(row));
      if (!item) continue;
      const [, folder, component, states, touch] = row;
      expect(folder, `${item.id}: Pasta`).toBe(folderOf(item.id).label);
      expect(component ?? "", `${item.id}: Componente`).toMatch(/`[A-Za-z]\w*`/);
      expect((states ?? "").length, `${item.id}: Estados is empty`).toBeGreaterThan(0);
      expect(touch, `${item.id}: Toque`).toBe(item.touch ? "sim" : "não");
    }

    const common = section(loadNote(MAP), "Componentes comuns");
    expect(common).toContain("ADR-T18-1");
    expect(common).toContain("ADR-T19-1");
  });

  it("screens map links an existing capture for every menu item", () => {
    const rows = mapRows();
    const base = join(ROOT, dirname(MAP));

    const withoutDesktop = rows.filter((row) => !DESKTOP_LINK.test(row[5] ?? "")).map(rowItemId);
    const broken = rows.flatMap((row) =>
      [...(row[5] ?? "").matchAll(CAPTURE_LINK)]
        .map((m) => m[1] ?? "")
        .filter((link) => !existsSync(join(base, link))),
    );

    expect(withoutDesktop, `${MAP}: items without a desktop capture link`).toEqual([]);
    expect(broken, `${MAP}: capture links to missing files`).toEqual([]);
  });
});

describe("screenshots script", () => {
  it("screenshots script is wired to npm and captures both viewports", () => {
    const pkg = JSON.parse(read("package.json")) as { scripts?: Record<string, string> };
    expect(pkg.scripts?.["screenshots"]).toBe("node scripts/screenshots.mjs");

    expect(existsSync(join(ROOT, SCRIPT)), `${SCRIPT} not found`).toBe(true);
    const source = read(SCRIPT);
    for (const needle of ["1440", "900", "390", "844", "attachments/telas"]) {
      expect(source, `${SCRIPT} mentions ${needle}`).toContain(needle);
    }
    expect(source).toMatch(
      /import\s*\{[^}]*\bchromium\b[^}]*\}\s*from\s*["']@playwright\/test["']/,
    );
    expect(source).toMatch(/import\s*\{[^}]*\bpreview\b[^}]*\}\s*from\s*["']vite["']/);
  });
});

describe("screens redesign proposal", () => {
  it("screens redesign proposal follows the proposal template", () => {
    const note = loadNote(PROPOSAL);
    const frontmatter = note.frontmatter.split("\n");

    expect(frontmatter).toContain('task: "[[T59 Telas - auditoria e proposta de reformulação]]"');
    expect(frontmatter).toContain("status: awaiting-verdicts");
    expect(frontmatter).toContain("tags: [proposal]");

    const titles = headingBlocks(note.body, 2).map((block) => block.title);
    const missing = PROPOSAL_SECTIONS.filter((title) => !titles.includes(title));
    expect(missing, `${PROPOSAL}: missing ## sections`).toEqual([]);
    const inOrder = titles.filter((title) => PROPOSAL_SECTIONS.includes(title));
    expect(inOrder, `${PROPOSAL}: section order`).toEqual(PROPOSAL_SECTIONS);
  });

  it("screens diagnosis covers the four complaints and the lessons", () => {
    const blocks = diagnosis();
    expectFields(PROPOSAL, blocks, DIAGNOSIS_FIELDS);

    const groups = blocks.map((block) => fields(block).get("Grupo") ?? "");
    const unknown = groups.filter((group) => !DIAGNOSIS_GROUPS.includes(group));
    const uncovered = DIAGNOSIS_GROUPS.filter((group) => !groups.includes(group));
    expect(unknown, `${PROPOSAL}: unknown Grupo slugs`).toEqual([]);
    expect(uncovered, `${PROPOSAL}: Grupo slugs without a problem`).toEqual([]);

    const unmeasured = blocks
      .filter((block) => !/`[^`]+`/.test(fields(block).get("Medida") ?? ""))
      .map((block) => block.title);
    expect(unmeasured, `${PROPOSAL}: Medida without the command in backticks`).toEqual([]);

    expect(duplicates(blocks.map(blockId)), `${PROPOSAL}: repeated D<n>`).toEqual([]);

    const text = section(loadNote(PROPOSAL), "Diagnóstico");
    for (const owner of ["formatVimCardLabel", "Evolução", "Referência"]) {
      expect(text, `${PROPOSAL}: owner case ${owner}`).toContain(owner);
    }
  });

  it("screens redesign proposal plans every accepted requirement", () => {
    const blocks = requirements();
    expect(
      blocks.map((block) => block.title),
      `${PROPOSAL}: ### blocks of "## Accepted requirements"`,
    ).toEqual(REQUIREMENTS);
    expectFields(PROPOSAL, blocks, REQUIREMENT_FIELDS);

    const tasks = new Set(shortListRows().flatMap((row) => ids(row[0] ?? "", "M").slice(0, 1)));
    for (const block of blocks) {
      const values = fields(block);
      const cited = ids(values.get("Task") ?? "", "M");
      expect(cited.length, `${block.title}: Task cites no M<n>`).toBeGreaterThan(0);
      expect(
        cited.filter((id) => !tasks.has(id)),
        `${block.title}: Task cites an M<n> missing from the short list`,
      ).toEqual([]);
      expect(values.get("Teste") ?? "", `${block.title}: Teste`).toMatch(TEST_FILE);
    }

    const [r1, , r3] = blocks;
    expect(r1?.text).toContain("Enter");
    expect(r1?.text).toMatch(/\b5\b/);
    expect(r1?.text).toMatch(/contests?/i);
    for (const stage of ["Entender", "Ver", "Praticar"]) {
      expect(r3?.text, `R3 names ${stage}`).toMatch(new RegExp(`\\b${stage}\\b`));
    }
  });

  it("screens redesign proposal covers every required group", () => {
    const blocks = ideas();
    expectFields(PROPOSAL, blocks, IDEA_FIELDS);
    expect(duplicates(blocks.map(blockId)), `${PROPOSAL}: repeated U<n>`).toEqual([]);

    const groups = blocks.map((block) => fields(block).get("Group") ?? "");
    const unknown = groups.filter((group) => !IDEA_GROUPS.includes(group));
    const uncovered = IDEA_GROUPS.filter((group) => !groups.includes(group));
    expect(unknown, `${PROPOSAL}: unknown Group slugs`).toEqual([]);
    expect(uncovered, `${PROPOSAL}: Group slugs without an idea`).toEqual([]);

    const identity = blocks.filter((block) => fields(block).get("Group") === "identity");
    for (const block of identity) {
      expect(block.text, `${block.title}: names direção A`).toContain("direção A");
      expect(block.text, `${block.title}: names direção B`).toContain("direção B");
    }
  });

  it("every redesign idea cites a diagnosed problem", () => {
    const diagnosed = new Set(diagnosis().map(blockId));
    const problems = ideas().map((block) => ({
      title: block.title,
      cited: ids(fields(block).get("Problem") ?? "", "D"),
    }));

    const uncited = problems.filter((p) => p.cited.length === 0).map((p) => p.title);
    const unknown = problems.flatMap((p) => p.cited.filter((id) => !diagnosed.has(id)));
    expect(uncited, `${PROPOSAL}: ideas whose Problem cites no D<n>`).toEqual([]);
    expect(unknown, `${PROPOSAL}: Problem cites a D<n> missing from the diagnosis`).toEqual([]);
  });

  it("ranking lists every redesign idea", () => {
    const blocks = ideas();
    const rows = table(PROPOSAL, section(loadNote(PROPOSAL), "Ranking"), RANKING_HEADER);

    const ranked = rows.map((row) => ids(row[1] ?? "", "U")[0] ?? "");
    expect(duplicates(ranked), `${PROPOSAL}: ideas ranked twice`).toEqual([]);
    expect([...ranked].sort(), `${PROPOSAL}: ranking vs ideas`).toEqual(blocks.map(blockId).sort());

    for (const row of rows) {
      const [, idea = "", value = "", size = "", risk = "", cost = "", score = "", verdict] = row;
      const block = blocks.find((candidate) => blockId(candidate) === ids(idea, "U")[0]);
      const title = block?.title.replace(/^U\d+\s+/, "") ?? "";
      expect(idea, `ranking row ${idea}: title`).toContain(title);
      expect(Object.keys(SIZE_COST), `ranking row ${idea}: Size`).toContain(size);
      expect(Object.keys(RISK_COST), `ranking row ${idea}: Risk`).toContain(risk);
      const expectedCost = (SIZE_COST[size] ?? Number.NaN) + (RISK_COST[risk] ?? Number.NaN);
      expect(cost, `ranking row ${idea}: Cost`).toBe(String(expectedCost));
      expect(value, `ranking row ${idea}: Value`).toMatch(/^\d+(\.\d+)?$/);
      expect(score, `ranking row ${idea}: Score`).toBe((Number(value) / expectedCost).toFixed(2));
      expect(verdict, `ranking row ${idea}: Verdict`).toBe("pending");
    }
  });

  it("migration plan names the tests every task touches", () => {
    const rows = shortListRows();
    const known = new Set(ideas().map(blockId));

    const badTask = rows.filter((row) => !/^M\d+\b/.test(row[0] ?? "")).map((row) => row[0]);
    expect(badTask, `${PROPOSAL}: Task cells must start with M<n>`).toEqual([]);
    expect(duplicates(rows.map((row) => ids(row[0] ?? "", "M")[0] ?? "")), "repeated M<n>").toEqual(
      [],
    );

    const unknownIdeas = rows.flatMap((row) =>
      ids(row[1] ?? "", "U").filter((id) => !known.has(id)),
    );
    expect(unknownIdeas, `${PROPOSAL}: short list cites missing ideas`).toEqual([]);

    const cited = new Set(rows.flatMap((row) => ids(row[2] ?? "", "R")));
    const unplanned = REQUIREMENTS.map((title) => title.split(" ")[0] ?? "").filter(
      (id) => !cited.has(id),
    );
    expect(unplanned, `${PROPOSAL}: requirements in no task`).toEqual([]);

    const untested = rows.filter((row) => !TEST_FILE.test(row[3] ?? "")).map((row) => row[0]);
    expect(untested, `${PROPOSAL}: tasks without a test file in backticks`).toEqual([]);
  });

  it("owner decisions cover direction, font, folders, tokens and order", () => {
    const text = section(loadNote(PROPOSAL), "Decisions for the owner").toLowerCase();
    const missing = OWNER_DECISION_TERMS.filter((term) => !text.includes(term));
    expect(missing, `${PROPOSAL}: owner decisions miss these terms`).toEqual([]);
  });
});

describe("redesign prototypes", () => {
  it("each visual direction has every prototype screen", () => {
    const missing = DIRECTIONS.flatMap((direction) =>
      PROTOTYPE_FILES.map((file) => `${PROTOTYPES}/${direction}/${file}`).filter(
        (path) => !existsSync(join(ROOT, path)),
      ),
    );
    expect(missing, "missing prototype files").toEqual([]);
  });

  it("prototypes use only source palette colours", () => {
    const palette = sourcePalette();
    expect(palette.size, `${THEME}: source palette is empty`).toBeGreaterThan(0);

    const paths = DIRECTIONS.flatMap((direction) =>
      PROTOTYPE_FILES.map((file) => `${PROTOTYPES}/${direction}/${file}`),
    );
    expect(
      paths.filter((path) => !existsSync(join(ROOT, path))),
      "missing prototype files",
    ).toEqual([]);

    const offending = paths.flatMap((path) => {
      const text = read(path);
      const hexes = [...text.matchAll(/(?<![&\w])#[0-9a-fA-F]{3,8}\b/g)].map((m) => m[0]);
      const badHex = hexes.filter(
        (hex) => ![4, 7].includes(hex.length) || !palette.has(expandHex(hex)),
      );
      const functions = text.match(/\b(rgba?|hsla?)\(/g) ?? [];
      return [...badHex, ...functions].map((found) => `${path}: ${found}`);
    });
    expect(offending, "colours outside the source palette").toEqual([]);
  });
});
