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
import { dynamicSegtreeBeats } from "./dynamic-segtree-beats";
import { lazySegtree } from "./lazy-segtree";
import { maxAddSegtree } from "./max-add-segtree";
import { rollbackSegtree } from "./rollback-segtree";
import { segtreeBeats } from "./segtree-beats";
import { liChao } from "./li-chao";
import { lineContainer } from "./line-container";
import { mergeSortTree } from "./merge-sort-tree";
import { segtree } from "./segtree";
import { cartesianTreeEntry } from "./cartesian-tree";
import { fenwick2dOffline } from "./fenwick-2d-offline";
import { prefixSum2d } from "./prefix-sum-2d";
import { suffixMax } from "./suffix-max";
import { xorTrie } from "./xor-trie";
import { sparseTable } from "./sparse-table";
import { treap } from "./treap";
import { waveletMatrix } from "./wavelet-matrix";
import { waveletRectangle } from "./wavelet-rectangle";
import { persistentTreap } from "./persistent-treap";
import { staticCht } from "./static-cht";
import { orderedSet } from "./ordered-set";
import { hashMap } from "./hash-map";
import { mergeableHeap } from "./mergeable-heap";
import { rope } from "./rope";
import { gnuBitset } from "./gnu-bitset";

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
  maxAddSegtree,
  segtreeBeats,
  dynamicSegtreeBeats,
  rollbackSegtree,
  prefixSum2d,
  suffixMax,
  fenwick2dOffline,
  cartesianTreeEntry,
  xorTrie,
  waveletMatrix,
  waveletRectangle,
  persistentTreap,
  staticCht,
  orderedSet,
  hashMap,
  mergeableHeap,
  rope,
  gnuBitset,
];
