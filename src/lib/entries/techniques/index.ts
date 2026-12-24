import type { LibraryDraft } from "../../model";
import { binarySearch } from "./binary-search";
import { countInversions } from "./count-inversions";
import { dncDp } from "./dnc-dp";
import { knapsack } from "./knapsack";
import { lis } from "./lis";
import { mo } from "./mo";

export const entries: readonly LibraryDraft[] = [
  binarySearch,
  lis,
  knapsack,
  countInversions,
  mo,
  dncDp,
];
