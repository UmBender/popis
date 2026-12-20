import type { LibraryDraft } from "../../model";
import { modint } from "./modint";
import { powMod } from "./pow-mod";
import { modInverse } from "./mod-inverse";
import { sieve } from "./sieve";
import { factorization } from "./factorization";
import { crt } from "./crt";
import { binomials } from "./binomials";

export const entries: readonly LibraryDraft[] = [
  modint,
  powMod,
  modInverse,
  sieve,
  factorization,
  crt,
  binomials,
];
