import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { read, ROOT } from "./source-files";

// Structure of the research notes in the vault. The content is reviewed by the
// owner; the format read here is described in the spec of each task note.

const TECHNIQUES_NOTE = "docs/architecture/Memorização - técnicas.md";

/** Notes whose `## Fontes` lists follow the shared source format. */
const NOTES = [TECHNIQUES_NOTE];

const MEMORY_TASKS = [
  "[[T55 Memória - pesquisa de técnicas de memorização]]",
  "[[T56 Memória - pesquisa de métodos de prática]]",
  "[[T57 Memória - proposta de treinos]]",
];

const REQUIRED_TECHNIQUES = [
  "Método dos lugares",
  "Sistema major",
  "Sistema de pinos",
  "PAO e sistemas de campeonato",
  "Método da palavra-chave",
  "Acrônimos e acrósticos",
  "Histórias encadeadas",
  "Agrupamento (chunking)",
  "Codificação elaborativa",
  "Codificação dupla",
  "Efeito de geração",
  "Efeito de autorreferência",
  "Efeito de teste",
  "Espaçamento",
];

const TECHNIQUE_FIELDS = ["Evidência", "Limite", "Material", "No app"];

const COMPARISON_COLUMNS = ["Técnica", "Evidência", "Custo de aprender", "Material", "Gerável"];

const EVIDENCE_LEVELS = ["forte", "moderada", "fraca"];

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
  if (!existsSync(join(ROOT, path))) throw new Error(`research note not found: ${path}`);
  const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(path));
  if (!match) throw new Error(`${path}: missing frontmatter`);
  return { path, frontmatter: match[1] ?? "", body: match[2] ?? "" };
}

/** The value of a frontmatter key, including indented or `-` continuation lines. */
function frontmatterValue(note: Note, key: string): string {
  const lines = note.frontmatter.split("\n");
  const start = lines.findIndex((line) => line.startsWith(`${key}:`));
  if (start < 0) throw new Error(`${note.path}: frontmatter has no "${key}"`);
  const value = [(lines[start] ?? "").slice(key.length + 1)];
  for (const line of lines.slice(start + 1)) {
    if (!/^(\s|-)/.test(line)) break;
    value.push(line);
  }
  return value.join("\n").trim();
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

function section(note: Note, title: string): string {
  const found = headingBlocks(note.body, 2).find((block) => block.title === title);
  if (!found) throw new Error(`${note.path}: missing section "## ${title}"`);
  return found.text;
}

function techniques(note: Note): Block[] {
  const blocks = headingBlocks(section(note, "Técnicas"), 3);
  expect(blocks.length, `${note.path}: "## Técnicas" has no ### subsections`).toBeGreaterThan(0);
  return blocks;
}

/** The text of a `**Name:**` field, up to the next field or the end of the block. */
function field(block: Block, name: string): string | undefined {
  const parts = block.text.split(new RegExp(`^\\*\\*(${TECHNIQUE_FIELDS.join("|")}):\\*\\*`, "m"));
  for (let i = 1; i < parts.length; i += 2) {
    if (parts[i] === name) return (parts[i + 1] ?? "").trim();
  }
  return undefined;
}

function evidenceLevel(block: Block): string {
  const text = field(block, "Evidência") ?? "";
  return (/^(forte|moderada|fraca)(?![\p{L}])/iu.exec(text)?.[1] ?? "").toLowerCase();
}

/** The list items of `## Fontes`, with indented continuation lines joined. */
function sourceItems(note: Note): string[] {
  const items: string[] = [];
  let open = false;
  for (const line of section(note, "Fontes").split("\n")) {
    if (line.startsWith("- ")) {
      items.push(line.slice(2).trim());
      open = true;
    } else if (open && /^\s+\S/.test(line)) {
      items[items.length - 1] += ` ${line.trim()}`;
    } else {
      open = false;
    }
  }
  expect(items.length, `${note.path}: "## Fontes" lists no source`).toBeGreaterThan(0);
  return items;
}

function sourceKeys(note: Note): string[] {
  return sourceItems(note).flatMap((item) => /^\[(F\d+)\]/.exec(item)?.[1] ?? []);
}

function citations(text: string): string[] {
  return [...text.matchAll(/\[(F\d+)\]/g)].map((m) => m[1] ?? "");
}

/** Fails unless every block cites at least one source, all of them listed. */
function expectListedCitations(note: Note, blocks: Block[]): void {
  const listed = new Set(sourceKeys(note));
  const uncited = blocks.filter((b) => citations(b.text).length === 0).map((b) => b.title);
  const unknown = citations(note.body).filter((key) => !listed.has(key));
  const grouped = note.body.match(/\[F\d+\s*[,;–-][^\]]*\]/g) ?? [];

  expect(uncited, `${note.path}: subsections without a [Fn] citation`).toEqual([]);
  expect(unknown, `${note.path}: citations missing from "## Fontes"`).toEqual([]);
  expect(grouped, `${note.path}: write one key per bracket, as [F1] [F2]`).toEqual([]);
}

/** The rows of the Markdown table in `text`, header first, separator dropped. */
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

describe("memory techniques research note", () => {
  it("memory techniques note has the required frontmatter and sections", () => {
    const note = loadNote(TECHNIQUES_NOTE);
    const tags = frontmatterValue(note, "tags");
    const tasks = frontmatterValue(note, "tasks");
    const required = [
      "O que o app tem hoje",
      "Técnicas",
      "Comparação",
      "O que não funciona",
      "Fontes",
    ];

    const found = headingBlocks(note.body, 2).map((block) => block.title);

    expect(tags).toBe("[architecture, research]");
    expect(frontmatterValue(note, "status")).toBe("proposed");
    for (const task of MEMORY_TASKS) expect(tasks).toContain(task);
    expect(found.filter((title) => required.includes(title))).toEqual(required);
  });

  it("memory techniques note links every app feature that touches memory", () => {
    const today = section(loadNote(TECHNIQUES_NOTE), "O que o app tem hoje");
    const features = [
      "T24 Treino adaptativo",
      "T32 Digitação - de memória",
      "T20 Vim - Aprender do básico ao avançado",
      "T46 Referência - C++ para CP",
      "T47 Referência - Python para CP",
      "T50 Referência - C++ avançado, GNU e pb_ds",
    ];

    const linked = [...today.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)].map((m) =>
      (m[1] ?? "").replace(/\s+/g, " ").trim(),
    );

    expect(features.filter((feature) => !linked.includes(feature))).toEqual([]);
  });

  it("memory techniques note covers every required technique", () => {
    const titles = techniques(loadNote(TECHNIQUES_NOTE)).map((block) => block.title);

    expect(REQUIRED_TECHNIQUES.filter((title) => !titles.includes(title))).toEqual([]);
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([]);
  });

  it("every memory technique has evidence, limit, material and app fields", () => {
    const blocks = techniques(loadNote(TECHNIQUES_NOTE));

    const missing = blocks.flatMap((block) =>
      TECHNIQUE_FIELDS.filter((name) => !field(block, name)).map(
        (name) => `${block.title}: **${name}:** is missing or empty`,
      ),
    );
    const unrated = blocks.filter((block) => !evidenceLevel(block)).map((block) => block.title);

    expect(missing).toEqual([]);
    expect(unrated, "**Evidência:** must start with forte, moderada or fraca").toEqual([]);
  });

  it("memory techniques covered by Dunlosky follow its utility ratings", () => {
    const blocks = techniques(loadNote(TECHNIQUES_NOTE));
    const expected = {
      "Efeito de teste": "forte",
      Espaçamento: "forte",
      "Codificação elaborativa": "moderada",
      "Método da palavra-chave": "fraca",
    };

    const rated = Object.fromEntries(
      Object.keys(expected).map((title) => {
        const block = blocks.find((b) => b.title === title);
        return [title, block ? evidenceLevel(block) : "missing technique"];
      }),
    );

    expect(rated).toEqual(expected);
  });

  it("every memory technique cites a listed source", () => {
    const note = loadNote(TECHNIQUES_NOTE);

    expectListedCitations(note, techniques(note));
  });

  it("every ineffective practice cites a listed source", () => {
    const note = loadNote(TECHNIQUES_NOTE);
    const blocks = headingBlocks(section(note, "O que não funciona"), 3);
    const required = ["Reler e grifar", "Estilos de aprendizagem", "Treino de memória de trabalho"];

    const titles = blocks.map((block) => block.title);

    expect(required.filter((title) => !titles.includes(title))).toEqual([]);
    expectListedCitations(note, blocks);
  });

  it("memory techniques comparison table has one row per technique", () => {
    const note = loadNote(TECHNIQUES_NOTE);
    const blocks = techniques(note);

    const [header, ...rows] = tableRows(section(note, "Comparação"));

    expect(header).toEqual(COMPARISON_COLUMNS);
    expect(rows.map((row) => row[0]).sort()).toEqual(blocks.map((b) => b.title).sort());
    for (const row of rows) {
      const [name = "", evidence = "", cost = "", material = "", generable = ""] = row;
      const block = blocks.find((b) => b.title === name);

      expect(row, `row "${name}" has the wrong number of cells`).toHaveLength(5);
      expect(EVIDENCE_LEVELS, `row "${name}": Evidência`).toContain(evidence);
      expect(block && evidenceLevel(block), `row "${name}" disagrees with its section`).toBe(
        evidence,
      );
      expect(["S", "M", "L"], `row "${name}": Custo de aprender`).toContain(cost);
      expect(material, `row "${name}": Material is empty`).not.toBe("");
      expect(["sim", "parcial", "não"], `row "${name}": Gerável`).toContain(generable);
    }
  });
});

describe("research note sources", () => {
  it("every listed source has an author, a year and a DOI or URL", () => {
    for (const path of NOTES) {
      const items = sourceItems(loadNote(path));

      const malformed = items.filter((item) => {
        const match = /^\[F\d+\]\s+(.+?)\s+\((?:19|20)\d{2}\)(.*)$/.exec(item);
        const author = match?.[1] ?? "";
        const rest = match?.[2] ?? "";
        const title = rest.replace(/<?https:\/\/[^\s>]+>?/g, "");
        return !(
          /\p{L}{2}/u.test(author) &&
          /\p{L}{2}/u.test(title) &&
          /https:\/\/[^\s<>/]+\/[^\s<>]+/.test(rest)
        );
      });
      const keys = items.flatMap((item) => /^\[(F\d+)\]/.exec(item)?.[1] ?? []);

      expect(malformed, `${path}: use "- [F1] Author (Year). Title. <https://…>"`).toEqual([]);
      expect(
        keys.filter((key, i) => keys.indexOf(key) !== i),
        `${path}: repeated keys`,
      ).toEqual([]);
    }
  });
});
