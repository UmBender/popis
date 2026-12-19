import type { LibraryDraft } from "../../model";
import { binarySearch } from "./binary-search";
import { knapsack } from "./knapsack";
import { lis } from "./lis";

export const entries: readonly LibraryDraft[] = [binarySearch, lis, knapsack];
