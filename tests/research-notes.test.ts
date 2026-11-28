import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { read, ROOT } from "./source-files";

// Structure of the research notes in the vault. The content is reviewed by the
// owner; the format read here is described in the spec of each task note.

const TECHNIQUES_NOTE = "docs/architecture/Memorização - técnicas.md";

const PRACTICE_NOTE = "docs/architecture/Memorização - prática.md";

/** Notes whose `## Fontes` lists follow the shared source format. */
const NOTES = [TECHNIQUES_NOTE, PRACTICE_NOTE];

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

const REQUIRED_METHODS = [
  "Prática de recuperação",
  "Espaçamento e curva de esquecimento",
  "Intercalação",
  "Feedback",
  "Protocolos de campeonato",
  "Prática deliberada aplicada à memória",
  "Treino de memória de trabalho e transferência",
];

const METHOD_FIELDS = ["Evidência", "Limite", "Parâmetros", "No app"];

const SESSION_COLUMNS = ["Parâmetro", "Valor recomendado", "Fonte"];

const SESSION_PARAMETERS = [
  "Duração da rodada",
  "Tempo de estudo",
  "Atraso até o recall",
  "Número inicial de itens",
  "Passo de aumento",
  "Critério de subir ou descer",
];

/** A session value may rely on this vault note instead of a listed source. */
const METRICS_LINK = "[[Métricas e evolução]]";

const SERIAL_COLUMNS = ["Mostrado", "Digitado", "Posição", "Prefixo", "Edição"];

// Shown, typed, then the position, longest-prefix and edit-distance scores.
// `?` is a position left blank and `(vazio)` an answer with no items.
const SERIAL_EXAMPLES = [
  ["4 1 7 9 2", "4 1 7 9 2", "5", "5", "5"],
  ["4 1 7 9 2", "4 1 8 9 2", "4", "2", "4"],
  ["4 1 7 9 2", "1 7 9 2", "0", "0", "4"],
  ["4 1 7 9 2", "? 1 7 9 2", "4", "0", "4"],
  ["4 1 7 9 2", "4 7 1 9 2", "3", "1", "3"],
  ["4 1 7 9 2", "8 4 1 7 9 2", "0", "0", "4"],
  ["4 1 7 9 2", "4 1 7 9 2 6", "5", "5", "4"],
  ["4 1 7 9 2", "4 1 7", "3", "3", "3"],
  ["4 1 7 9 2", "(vazio)", "0", "0", "0"],
  ["4 1 7 9 2", "3 3 3 3 3 3 3", "0", "0", "0"],
  ["1 1 2 2", "1 2 2", "2", "1", "3"],
];

const PAIR_COLUMNS = ["Pares mostrados", "Respostas", "Acertos"];

const SHOWN_PAIRS = "gato=cat; sol=sun; mar=sea";

// Answer order is free, unknown cues are ignored and a repeated cue keeps its
// last answer.
const PAIR_EXAMPLES = [
  [SHOWN_PAIRS, "mar=sea; gato=cat; sol=sun", "3"],
  [SHOWN_PAIRS, "gato=sun; sol=cat; mar=sea", "1"],
  [SHOWN_PAIRS, "gato=cat", "1"],
  [SHOWN_PAIRS, "(vazio)", "0"],
  [SHOWN_PAIRS, "gato=cat; lua=moon", "1"],
  [SHOWN_PAIRS, "gato=dog; gato=cat", "1"],
  [SHOWN_PAIRS, "gato=cat; gato=dog", "0"],
];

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

function methods(note: Note): Block[] {
  const blocks = headingBlocks(section(note, "Métodos"), 3);
  expect(blocks.length, `${note.path}: "## Métodos" has no ### subsections`).toBeGreaterThan(0);
  return blocks;
}

/** The text of a `**Name:**` field, up to the next field or the end of the block. */
function field(block: Block, name: string, names = TECHNIQUE_FIELDS): string | undefined {
  const parts = block.text.split(new RegExp(`^\\*\\*(${names.join("|")}):\\*\\*`, "m"));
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

/** The single table of a `###` subsection of `## Medida`. */
function scoringTable(note: Note, title: string): string[][] {
  const block = headingBlocks(section(note, "Medida"), 3).find((b) => b.title === title);
  if (!block) throw new Error(`${note.path}: missing subsection "### ${title}" in "## Medida"`);
  return tableRows(block.text);
}

describe("memory practice research note", () => {
  it("memory practice note has the required frontmatter and sections", () => {
    const note = loadNote(PRACTICE_NOTE);
    const tags = frontmatterValue(note, "tags");
    const tasks = frontmatterValue(note, "tasks");
    const required = [
      "O que o app tem hoje",
      "Métodos",
      "Parâmetros de sessão",
      "Medida",
      "Limites honestos",
      "Fontes",
    ];

    const found = headingBlocks(note.body, 2).map((block) => block.title);

    expect(tags).toBe("[architecture, research]");
    expect(frontmatterValue(note, "status")).toBe("proposed");
    for (const task of MEMORY_TASKS) expect(tasks).toContain(task);
    expect(found.filter((title) => required.includes(title))).toEqual(required);
  });

  it("memory practice note covers every required method", () => {
    const titles = methods(loadNote(PRACTICE_NOTE)).map((block) => block.title);

    expect(REQUIRED_METHODS.filter((title) => !titles.includes(title))).toEqual([]);
    expect(titles.filter((title, i) => titles.indexOf(title) !== i)).toEqual([]);
  });

  it("every memory practice method has evidence, limit, parameters and app fields", () => {
    const blocks = methods(loadNote(PRACTICE_NOTE));

    const missing = blocks.flatMap((block) =>
      METHOD_FIELDS.filter((name) => !field(block, name, METHOD_FIELDS)).map(
        (name) => `${block.title}: **${name}:** is missing or empty`,
      ),
    );
    // Source keys such as [F5] do not count as a number.
    const vague = blocks
      .filter((block) => {
        const text = field(block, "Parâmetros", METHOD_FIELDS) ?? "";
        return !/\d/.test(text.replace(/\[F\d+\]/g, ""));
      })
      .map((block) => block.title);

    expect(missing).toEqual([]);
    expect(vague, "**Parâmetros:** needs concrete numbers").toEqual([]);
  });

  it("every memory practice method cites a listed source", () => {
    const note = loadNote(PRACTICE_NOTE);

    expectListedCitations(note, methods(note));
  });

  it("memory practice session table gives a source for every parameter", () => {
    const note = loadNote(PRACTICE_NOTE);
    const listed = new Set(sourceKeys(note));

    const [header, ...rows] = tableRows(section(note, "Parâmetros de sessão"));
    const names = rows.map((row) => row[0] ?? "");

    expect(header).toEqual(SESSION_COLUMNS);
    expect(SESSION_PARAMETERS.filter((name) => !names.includes(name))).toEqual([]);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
    for (const row of rows) {
      const [name = "", value = "", source = ""] = row;
      const keys = citations(source);

      expect(row, `row "${name}" has the wrong number of cells`).toHaveLength(3);
      expect(value, `row "${name}": Valor recomendado needs a number`).toMatch(/\d/);
      expect(
        keys.length > 0 || source.includes(METRICS_LINK),
        `row "${name}": Fonte needs a [Fn] key or ${METRICS_LINK}`,
      ).toBe(true);
      expect(
        keys.filter((key) => !listed.has(key)),
        `row "${name}": keys missing from "## Fontes"`,
      ).toEqual([]);
    }
  });

  it("memory practice serial recall examples match the scoring definitions", () => {
    const [header, ...rows] = scoringTable(loadNote(PRACTICE_NOTE), "Recall serial");

    expect(header).toEqual(SERIAL_COLUMNS);
    expect(rows.map((row) => row.join(" / ")).sort()).toEqual(
      SERIAL_EXAMPLES.map((row) => row.join(" / ")).sort(),
    );
  });

  it("memory practice paired associate examples match the scoring definition", () => {
    const [header, ...rows] = scoringTable(loadNote(PRACTICE_NOTE), "Pares associados");

    expect(header).toEqual(PAIR_COLUMNS);
    expect(rows.map((row) => row.join(" / ")).sort()).toEqual(
      PAIR_EXAMPLES.map((row) => row.join(" / ")).sort(),
    );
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
