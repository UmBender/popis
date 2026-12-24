import type { LibraryDraft } from "../../model";
import { ahoCorasick } from "./aho-corasick";
import { kmp } from "./kmp";
import { manacher } from "./manacher";
import { stringHashing } from "./string-hashing";
import { suffixArray } from "./suffix-array";
import { suffixAutomaton } from "./suffix-automaton";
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
];
