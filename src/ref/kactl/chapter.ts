/** Topic and section order of kactl.tex and each chapter.tex (T63). */

const activeLines = (tex: string) =>
  tex
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => !line.startsWith("%"));

/** Folders of `\kactlchapter{…}` lines of kactl.tex, in order. */
export function parseBook(tex: string): readonly string[] {
  return activeLines(tex).flatMap((line) =>
    [...line.matchAll(/\\kactlchapter\{([^{}]*)\}/g)].map((m) => String(m[1])),
  );
}

export function parseChapter(tex: string): {
  readonly title: string | null;
  readonly sections: readonly { readonly title: string; readonly files: readonly string[] }[];
} {
  let title: string | null = null;
  let current: { title: string; files: string[] } = { title: "", files: [] };
  const sections = [current];
  for (const line of activeLines(tex)) {
    const command = /\\(chapter|section|kactlimport)(?:\[[^\]]*\])?\{([^{}]*)\}/.exec(line);
    if (command === null) continue;
    const [, name, argument = ""] = command;
    if (name === "chapter") {
      title ??= argument;
    } else if (name === "section") {
      current = { title: argument, files: [] };
      sections.push(current);
    } else {
      current.files.push(argument);
    }
  }
  return { title, sections: sections.filter((s) => s.files.length > 0) };
}
