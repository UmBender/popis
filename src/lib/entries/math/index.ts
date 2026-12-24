import type { LibraryDraft } from "../../model";
import { modint } from "./modint";
import { powMod } from "./pow-mod";
import { modInverse } from "./mod-inverse";
import { sieve } from "./sieve";
import { factorization } from "./factorization";
import { crt } from "./crt";
import { binomials } from "./binomials";
import { matrix } from "./matrix";
import { ntt } from "./ntt";
import { xorBasis } from "./xor-basis";
import { gaussianElimination } from "./gaussian-elimination";
import { discreteLog } from "./discrete-log";
import { fft } from "./fft";
import { xorConvolution } from "./xor-convolution";

export const entries: readonly LibraryDraft[] = [
  modint,
  powMod,
  modInverse,
  sieve,
  factorization,
  crt,
  binomials,
  matrix,
  ntt,
  xorBasis,
  gaussianElimination,
  discreteLog,
  fft,
  xorConvolution,
];
