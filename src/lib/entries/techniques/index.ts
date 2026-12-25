import type { LibraryDraft } from "../../model";
import { binarySearch } from "./binary-search";
import { boundedKnapsack } from "./bounded-knapsack";
import { boundedSubsetSum } from "./bounded-subset-sum";
import { countInversions } from "./count-inversions";
import { dncDp } from "./dnc-dp";
import { knapsack } from "./knapsack";
import { knuthDp } from "./knuth-dp";
import { lis } from "./lis";
import { lis3d } from "./lis-3d";
import { mo } from "./mo";
import { offlineDeletions } from "./offline-deletions";
import { subsetSumBitset } from "./subset-sum-bitset";
import { ternarySearch } from "./ternary-search";

export const entries: readonly LibraryDraft[] = [
  binarySearch,
  lis,
  knapsack,
  countInversions,
  mo,
  dncDp,
  ternarySearch,
  knuthDp,
  offlineDeletions,
  lis3d,
  subsetSumBitset,
  boundedSubsetSum,
  boundedKnapsack,
];
