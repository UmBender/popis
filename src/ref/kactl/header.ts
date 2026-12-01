/** Headers and code read with the rules of KACTL's own preprocessor (T63). */

const C_EXTENSIONS: readonly string[] = ["h", "cpp", "java"];
const HASH_EXTENSIONS: readonly string[] = ["py", "sh"];

/** The header comment lines, each flagged when it may open a field. */
function headerLines(content: string, ext: string): readonly { text: string; opens: boolean }[] {
  if (C_EXTENSIONS.includes(ext)) {
    const block = /\/\*\*([\s\S]*?)\*\//.exec(content)?.[1] ?? "";
    return block.split("\n").map((raw) => {
      const line = raw.trim();
      const starred = line.startsWith("*");
      return { text: starred ? line.slice(1).trim() : line, opens: starred };
    });
  }
  if (!HASH_EXTENSIONS.includes(ext)) return [];
  const lines = content.split("\n").map((raw) => raw.trim());
  const end = lines.findIndex((line) => line !== "" && !line.startsWith("#"));
  return lines
    .slice(0, end === -1 ? lines.length : end)
    .map((line) =>
      line.startsWith("#")
        ? { text: line.slice(1).trim(), opens: true }
        : { text: line, opens: false },
    );
}

/** The header fields, by name ("License", "Description", …), values trimmed. */
export function parseHeader(content: string, ext: string): Readonly<Record<string, string>> {
  const fields = new Map<string, string>();
  let current: { key: string; value: string } | null = null;
  const save = () => {
    if (current !== null) fields.set(current.key, current.value.trim());
  };
  for (const { text, opens } of headerLines(content, ext)) {
    // A field is "Key:" with a capitalised key without spaces.
    const field = opens ? /^([A-Z][^ :]*):(.*)$/.exec(text) : null;
    if (field !== null) {
      save();
      current = { key: String(field[1]), value: String(field[2]).trim() };
    } else if (current !== null) {
      current.value += `\n${text}`;
    }
  }
  save();
  return Object.fromEntries(fields);
}

export function cleanCode(
  content: string,
  ext: string,
): { readonly code: string; readonly includes: readonly string[] } {
  if (!C_EXTENSIONS.includes(ext)) return { code: content.trim(), includes: [] };
  const includes: string[] = [];
  const kept: string[] = [];
  for (const original of content.split("\n")) {
    if (original.includes("exclude-line")) continue;
    let line = original.includes("include-line") ? original.replace("// ", "") : original;
    const cut = line.indexOf("///");
    if (cut !== -1) line = line.slice(0, cut).trimEnd();
    if (line === "#pragma once" || (cut !== -1 && line === "")) continue;
    const trimmed = line.trim();
    if (trimmed.startsWith("#include") && !original.includes("keep-include")) {
      includes.push(
        trimmed
          .slice("#include".length)
          .trim()
          .replace(/^["<]|[">]$/g, ""),
      );
      continue;
    }
    kept.push(line);
  }
  // Doc comments go with the whitespace before them, as KACTL's rstrip does.
  const code = kept
    .join("\n")
    .replace(/\s*\/\*\*[\s\S]*?\*\//g, "")
    .trim();
  return { code, includes };
}
