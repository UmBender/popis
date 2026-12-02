/** The pure part of the KACTL importer (T63, ADR-T63-1). */
import { parseBook, parseChapter } from "./chapter";
import { cleanCode, parseHeader } from "./header";
import { latexToText } from "./latex";
import { classifyLicense } from "./license";
import type { KactlData, KactlEntry, KactlSection, KactlTopic, SourceFile } from "./model";
import { fileUrl } from "./source";

export const CODE_EXTENSIONS: readonly string[] = ["h", "cpp", "py", "sh", "java"];
export const OTHER_SECTION = "Outros";
export const TOPIC_TITLES: Readonly<Record<string, string>> = {
  contest: "Prova",
  math: "Matemática",
  "data-structures": "Estruturas de dados",
  numerical: "Numérico",
  "number-theory": "Teoria dos números",
  combinatorial: "Combinatória",
  graph: "Grafos",
  geometry: "Geometria",
  strings: "Strings",
  various: "Diversos",
  appendix: "Apêndice",
  tex: "Ferramentas",
};

const baseName = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const folderName = (path: string) => path.slice(0, path.indexOf("/"));
const extension = (path: string) => path.slice(path.lastIndexOf(".") + 1);
/** Plain string order of distinct strings, the same on every machine. */
const compare = (a: string, b: string) => (a < b ? -1 : 1);

export function isCodeFile(path: string): boolean {
  const name = baseName(path);
  return !name.startsWith(".") && name.includes(".") && CODE_EXTENSIONS.includes(extension(name));
}

export function entryName(fileName: string): string {
  return fileName.endsWith(".h") ? fileName.slice(0, -2) : fileName;
}

export function entryId(name: string): string {
  const id = name.toLowerCase().replace(/\./g, "-");
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error(`invalid name ${name}`);
  return id;
}

function entryOf(
  file: SourceFile,
  commit: string,
  blurbs: Readonly<Record<string, string>>,
): KactlEntry {
  const { path, content } = file;
  const ext = extension(path);
  const header = parseHeader(content, ext);
  const field = (key: string) => (Object.hasOwn(header, key) ? header[key] : undefined);
  const name = entryName(baseName(path));
  const id = entryId(name);
  const topic = folderName(path);
  const url = fileUrl(commit, path);
  const licenseField = field("License");
  const licence = classifyLicense(licenseField, path);
  if (licence.kind === "link") {
    const blurb = Object.hasOwn(blurbs, path) ? blurbs[path] : undefined;
    if (blurb === undefined) throw new Error(`missing blurb for ${path}`);
    return { kind: "link", id, name, path, topic, url, reason: licence.reason, blurb };
  }
  /** `{ key: value }`, or nothing when the field is missing or empty once converted. */
  const optional = <K extends string>(
    key: K,
    from: string,
    convert: (value: string) => string = (v) => v,
  ): Partial<Record<K, string>> => {
    const value = convert(field(from) ?? "");
    return value === "" ? {} : ({ [key]: value } as Record<K, string>);
  };
  const { code, includes } = cleanCode(content, ext);
  return {
    kind: "full",
    id,
    name,
    path,
    topic,
    url,
    license: licence.license,
    // A published entry always has the field: no field means link only.
    licenseField: String(licenseField).trim(),
    notice: licence.notice,
    ...optional("author", "Author"),
    ...optional("date", "Date"),
    ...optional("source", "Source"),
    ...optional("description", "Description", latexToText),
    ...optional("usage", "Usage"),
    ...optional("time", "Time", latexToText),
    ...optional("memory", "Memory", latexToText),
    ...optional("status", "Status"),
    includes,
    code,
  };
}

/** The topic of one folder: the sections of its chapter.tex, then the files left over. */
function topicOf(
  folder: string,
  files: readonly SourceFile[],
  chapter: string | undefined,
  entry: (file: SourceFile) => KactlEntry,
): KactlTopic {
  const left = new Map(files.map((f) => [f.path, f]));
  const sections: KactlSection[] = [];
  for (const section of parseChapter(chapter ?? "").sections) {
    const entries: KactlEntry[] = [];
    for (const name of section.files) {
      const path = `${folder}/${name}`;
      const file = left.get(path);
      if (file === undefined) continue;
      left.delete(path);
      entries.push(entry(file));
    }
    if (entries.length > 0) sections.push({ title: section.title, entries });
  }
  if (left.size > 0) {
    const entries = [...left.values()].sort((a, b) => compare(a.path, b.path)).map(entry);
    sections.push({ title: OTHER_SECTION, entries });
  }
  const ids = new Set<string>();
  for (const { id } of sections.flatMap((s) => s.entries)) {
    if (ids.has(id)) throw new Error(`duplicate id ${folder}/${id}`);
    ids.add(id);
  }
  const title = Object.hasOwn(TOPIC_TITLES, folder) ? TOPIC_TITLES[folder] : undefined;
  return { id: folder, title: title ?? folder, sections };
}

export function importKactl(
  files: readonly SourceFile[],
  commit: string,
  blurbs: Readonly<Record<string, string>>,
  permitted: readonly string[] = [],
): KactlData {
  void permitted;
  const byPath = new Map(files.map((f) => [f.path, f.content]));
  const book = byPath.get("kactl.tex");
  if (book === undefined) throw new Error("missing kactl.tex");
  const code = files.filter((f) => f.path.includes("/") && isCodeFile(f.path));
  const folders = [...new Set(code.map((f) => folderName(f.path)))].sort(compare);
  const listed = parseBook(book).filter((f) => folders.includes(f));
  const order = [...new Set([...listed, ...folders])];
  const used = new Set<string>();
  const entry = (file: SourceFile) => {
    const built = entryOf(file, commit, blurbs);
    if (built.kind === "link") used.add(built.path);
    return built;
  };
  const topics = order.map((folder) =>
    topicOf(
      folder,
      code.filter((f) => folderName(f.path) === folder),
      byPath.get(`${folder}/chapter.tex`),
      entry,
    ),
  );
  const unused = Object.keys(blurbs).find((path) => !used.has(path));
  if (unused !== undefined) throw new Error(`unused blurb for ${unused}`);
  return { commit, topics };
}
