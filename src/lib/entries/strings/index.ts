import type { LibraryDraft } from "../../model";
import { ahoCorasick } from "./aho-corasick";
import { concatHash } from "./concat-hash";
import { kmp } from "./kmp";
import { longestCommonSubstring } from "./longest-common-substring";
import { lyndon } from "./lyndon";
import { manacher } from "./manacher";
import { minRotation } from "./min-rotation";
import { palindromicTree } from "./palindromic-tree";
import { stringHashing } from "./string-hashing";
import { suffixArray } from "./suffix-array";
import { stringRuns } from "./string-runs";
import { suffixAutomaton } from "./suffix-automaton";
import { suffixTree } from "./suffix-tree";
import { trie } from "./trie";
import { zFunction } from "./z-function";

export const entries: readonly LibraryDraft[] = [
  kmp,
  zFunction,
  stringHashing,
  trie,
  ahoCorasick,
  suffixArray,
  manacher,
  suffixAutomaton,
  minRotation,
  lyndon,
  palindromicTree,
  longestCommonSubstring,
  suffixTree,
  stringRuns,
  concatHash,
];
