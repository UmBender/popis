import type { LibraryDraft } from "../../model";
import { contestTemplate } from "./contest-template";
import { fileHash } from "./file-hash";

export const entries: readonly LibraryDraft[] = [contestTemplate, fileHash];
