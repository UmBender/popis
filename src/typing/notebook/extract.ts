import type {
  NotebookEdition,
  NotebookExtract,
  NotebookFile,
  NotebookTemplate,
  NotebookWarning,
} from "./types";

const BOOK_PATH = "content/book.tex";
const CONTENT_PREFIX = "content/";
const CONTENT_PATH_PREFIX = /^content\//;
const BEGIN_MARKER = "// begin template //";
const END_MARKER = "// end template //";
const CATEGORY_INPUT = /^content\/([^/]+)\/main(?:\.tex)?$/;

/** How many `{…}` arguments each entry macro takes. */
const ENTRY_ARITY: Readonly<Record<string, number>> = {
  templateentry: 4,
  mintedentry: 5,
  notebookentry: 3,
  addtemplate: 1,
};

/** What is read in each kind of file. Whole control words only: `\fill` is not `\fi`. */
const BOOK_WORDS = /\\(ifextended|else|fi|input)(?![A-Za-z])/g;
const CATEGORY_WORDS =
  /\\(ifextended|else|fi|subsection|subsubsection|templateentry|mintedentry|notebookentry|addtemplate)(?![A-Za-z])/g;

interface Groups {
  readonly args: readonly string[];
  /** Index just after the last closing brace. */
  readonly end: number;
}

/** `count` balanced `{…}` groups from `from`, or null when one is not there. */
function readGroups(text: string, from: number, count: number): Groups | null {
  const args: string[] = [];
  let index = from;
  while (args.length < count) {
    while (/\s/.test(text.charAt(index))) index++;
    if (text.charAt(index) !== "{") return null;
    const start = ++index;
    for (let depth = 1; depth > 0; index++) {
      if (index >= text.length) return null;
      const char = text.charAt(index);
      if (char === "\\") index++;
      else if (char === "{") depth++;
      else if (char === "}") depth--;
    }
    args.push(text.slice(start, index - 1));
  }
  return { args, end: index };
}

interface Macro {
  readonly name: string;
  readonly args: readonly string[];
  /** True inside an open `\ifextended` branch. */
  readonly extended: boolean;
}

/**
 * The macros of a `.tex` file in reading order, with the arguments of an entry
 * consumed. An entry without its arguments is reported with `args: []`.
 */
function readMacros(source: string, controlWords: RegExp): readonly Macro[] {
  const text = source.replace(/(?<!\\)%[^\n]*/g, "");
  const branches: NotebookEdition[] = [];
  const macros: Macro[] = [];
  const words = new RegExp(controlWords);

  for (let match = words.exec(text); match !== null; match = words.exec(text)) {
    const name = match[1]!;
    if (name === "ifextended") {
      branches.push("extended");
    } else if (name === "else") {
      if (branches.length > 0) branches[branches.length - 1] = "core";
    } else if (name === "fi") {
      branches.pop();
    } else {
      const arity = ENTRY_ARITY[name];
      const groups = readGroups(text, words.lastIndex, arity ?? 1);
      macros.push({ name, args: groups?.args ?? [], extended: branches.includes("extended") });
      // Only an entry consumes its arguments.
      if (arity !== undefined && groups !== null) words.lastIndex = groups.end;
    }
  }
  return macros;
}

function collapse(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

/** The code between the markers, as the notebook's `prepare.py`; else the whole file. */
function templateCode(content: string): string {
  const begin = content.lastIndexOf(BEGIN_MARKER);
  if (begin === -1) return content.trimEnd();
  const rest = content.slice(begin + BEGIN_MARKER.length);
  return rest.split(END_MARKER, 1).join("").trim();
}

interface Entry {
  readonly title: string;
  readonly summary: string;
  /** From the notebook's root: `content/dsa/fft.cpp`. */
  readonly path: string;
}

/** The entry a well-formed macro lists, or null when it lists no file. */
function readEntry({ name, args }: Macro, heading: string | null): Entry | null {
  const arg = (index: number): string => args[index]!;

  if (name === "notebookentry") {
    const added = readMacros(arg(2), CATEGORY_WORDS).find(
      (m) => m.name === "addtemplate" && m.args.length > 0,
    );
    if (added === undefined) return null;
    const path = CONTENT_PREFIX + added.args.join("").trim();
    return { title: collapse(arg(0)), summary: collapse(arg(1)), path };
  }
  if (name === "addtemplate") {
    const path = CONTENT_PREFIX + arg(0).trim();
    return { title: heading ?? path.slice(path.lastIndexOf("/") + 1), summary: "", path };
  }
  const minted = name === "mintedentry";
  return {
    title: collapse(arg(0)),
    summary: collapse(arg(2)) || collapse(arg(1)),
    path: minted ? arg(4).trim() : CONTENT_PREFIX + arg(3).trim(),
  };
}

/** Read the templates of the notebook's book, in book order (ADR-T69-1). */
export function extractNotebook(files: readonly NotebookFile[]): NotebookExtract {
  const contents = new Map(files.map((f) => [f.path, f.content]));
  const templates: NotebookTemplate[] = [];
  const warnings: NotebookWarning[] = [];
  const seen = new Set<string>();

  const readCategory = (category: string, main: string, source: string, gated: boolean): void => {
    let heading: string | null = null;
    for (const macro of readMacros(source, CATEGORY_WORDS)) {
      if (macro.name === "subsection" || macro.name === "subsubsection") {
        // A heading without its argument keeps the previous one.
        for (const text of macro.args) heading = collapse(text);
        continue;
      }
      if (macro.args.length === 0) {
        warnings.push({ kind: "malformed", source: main, detail: `\\${macro.name}` });
        continue;
      }
      const entry = readEntry(macro, heading);
      if (entry === null) continue;

      const content = contents.get(entry.path);
      const id = entry.path.replace(CONTENT_PATH_PREFIX, "");
      if (content === undefined) {
        warnings.push({ kind: "missing-file", source: main, detail: entry.path });
      } else if (seen.has(id)) {
        warnings.push({ kind: "duplicate", source: main, detail: entry.path });
      } else {
        seen.add(id);
        templates.push({
          id,
          category,
          title: entry.title,
          summary: entry.summary,
          edition: gated || macro.extended ? "extended" : "core",
          code: templateCode(content),
        });
      }
    }
  };

  const book = contents.get(BOOK_PATH);
  if (book === undefined) {
    warnings.push({ kind: "missing-file", source: BOOK_PATH, detail: BOOK_PATH });
    return { templates, warnings };
  }

  for (const macro of readMacros(book, BOOK_WORDS)) {
    const category = CATEGORY_INPUT.exec(macro.args.join("").trim())?.[1];
    if (category === undefined) continue;
    const main = `${CONTENT_PREFIX}${category}/main.tex`;
    const source = contents.get(main);
    if (source === undefined) {
      warnings.push({ kind: "missing-file", source: BOOK_PATH, detail: main });
    } else {
      readCategory(category, main, source, macro.extended);
    }
  }
  return { templates, warnings };
}
