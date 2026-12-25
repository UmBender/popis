import type { LibraryDraft } from "../../model";
import { dsuPotential } from "./dsu-potential";
import { dsuRange } from "./dsu-range";
import { intervalSet } from "./interval-set";
import { intervalMap } from "./interval-map";
import { monoidDeque } from "./monoid-deque";
import { dsu } from "./dsu";
import { dsuRollback } from "./dsu-rollback";
import { fenwick2d } from "./fenwick-2d";
import { fenwickTree } from "./fenwick-tree";
import { lazySegtree } from "./lazy-segtree";
import { liChao } from "./li-chao";
import { lineContainer } from "./line-container";
import { mergeSortTree } from "./merge-sort-tree";
import { segtree } from "./segtree";
import { sparseTable } from "./sparse-table";
import { treap } from "./treap";

export const entries: readonly LibraryDraft[] = [
  dsu,
  fenwickTree,
  segtree,
  lazySegtree,
  sparseTable,
  mergeSortTree,
  liChao,
  dsuRollback,
  fenwick2d,
  treap,
  lineContainer,
  dsuPotential,
  dsuRange,
  intervalSet,
  intervalMap,
  monoidDeque,
];
