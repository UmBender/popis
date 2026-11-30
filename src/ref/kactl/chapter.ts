/** Topic and section order of kactl.tex and each chapter.tex (T63). */

/** Folders of `\kactlchapter{…}` lines of kactl.tex, in order. */
export function parseBook(tex: string): readonly string[] {
  throw new Error(`todo ${tex}`);
}

export function parseChapter(tex: string): {
  readonly title: string | null;
  readonly sections: readonly { readonly title: string; readonly files: readonly string[] }[];
} {
  throw new Error(`todo ${tex}`);
}
