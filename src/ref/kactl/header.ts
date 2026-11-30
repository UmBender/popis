/** Headers and code read with the rules of KACTL's own preprocessor (T63). */

/** The header fields, by name ("License", "Description", …), values trimmed. */
export function parseHeader(content: string, ext: string): Readonly<Record<string, string>> {
  throw new Error(`todo ${ext} ${content}`);
}

export function cleanCode(
  content: string,
  ext: string,
): { readonly code: string; readonly includes: readonly string[] } {
  throw new Error(`todo ${ext} ${content}`);
}
