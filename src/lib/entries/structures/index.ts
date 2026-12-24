import type { LibraryDraft } from "../../model";
import { dsu } from "./dsu";
import { fenwickTree } from "./fenwick-tree";
import { lazySegtree } from "./lazy-segtree";
import { liChao } from "./li-chao";
import { mergeSortTree } from "./merge-sort-tree";
import { segtree } from "./segtree";
import { sparseTable } from "./sparse-table";

export const entries: readonly LibraryDraft[] = [
  dsu,
  fenwickTree,
  segtree,
  lazySegtree,
  sparseTable,
  mergeSortTree,
  liChao,
];
