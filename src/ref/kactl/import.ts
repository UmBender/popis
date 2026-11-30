/** The pure part of the KACTL importer (T63, ADR-T63-1). */
import type { KactlData, SourceFile } from "./model";

export const CODE_EXTENSIONS: readonly string[] = [];
export const OTHER_SECTION = "Outros";
export const TOPIC_TITLES: Readonly<Record<string, string>> = {};

export function isCodeFile(path: string): boolean {
  throw new Error(`todo ${path}`);
}

export function entryName(fileName: string): string {
  throw new Error(`todo ${fileName}`);
}

export function entryId(name: string): string {
  throw new Error(`todo ${name}`);
}

export function importKactl(
  files: readonly SourceFile[],
  commit: string,
  blurbs: Readonly<Record<string, string>>,
): KactlData {
  throw new Error(`todo ${commit} ${String(files.length)} ${String(Object.keys(blurbs).length)}`);
}
