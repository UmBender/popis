import type { LibraryDraft } from "../../model";
import { bumpAllocator } from "./bump-allocator";
import { contestTemplate } from "./contest-template";
import { fastInput } from "./fast-input";
import { fileHash } from "./file-hash";
import { simdLoops } from "./simd-loops";

export const entries: readonly LibraryDraft[] = [
  contestTemplate,
  fileHash,
  fastInput,
  bumpAllocator,
  simdLoops,
];
