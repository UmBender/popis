import type { LibraryDraft } from "../../model";
import { polynomial } from "./polynomial";
import { polynomialRoots } from "./polynomial-roots";
import { powerSeries } from "./power-series";
import { bostanMoriEntry } from "./bostan-mori";
import { subsetZeta } from "./subset-zeta";
import { divisorZeta } from "./divisor-zeta";
import { subsetConvolutionEntry } from "./subset-convolution";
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
import { determinant } from "./determinant";
import { solveLinearBinary } from "./solve-linear-binary";
import { matrixInverse } from "./matrix-inverse";
import { tridiagonal } from "./tridiagonal";
import { semiringMatrix } from "./semiring-matrix";
import { eulerPhi } from "./euler-phi";
import { floorSum } from "./floor-sum";
import { minModLinear } from "./min-mod-linear";
import { modSqrt } from "./mod-sqrt";
import { totientMobiusSums } from "./totient-mobius-sums";
import { continuedFractions } from "./continued-fractions";
import { fractionBinarySearch } from "./fraction-binary-search";
import { fastMod } from "./fast-mod";
import { segmentedSieve } from "./segmented-sieve";
import { permutationIndex } from "./permutation-index";
import { lagrangeInterpolation } from "./lagrange-interpolation";
import { lagrangePolynomial } from "./lagrange-polynomial";
import { berlekampMasseyEntry } from "./berlekamp-massey";
import { simplex } from "./simplex";
import { goldenSectionSearch } from "./golden-section-search";
import { hillClimbing } from "./hill-climbing";
import { simpsonIntegration } from "./simpson-integration";
import { linearRecurrenceEntry } from "./linear-recurrence";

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
  determinant,
  solveLinearBinary,
  matrixInverse,
  tridiagonal,
  semiringMatrix,
  eulerPhi,
  floorSum,
  minModLinear,
  modSqrt,
  totientMobiusSums,
  continuedFractions,
  fractionBinarySearch,
  fastMod,
  segmentedSieve,
  permutationIndex,
  lagrangeInterpolation,
  lagrangePolynomial,
  berlekampMasseyEntry,
  linearRecurrenceEntry,
  polynomial,
  polynomialRoots,
  powerSeries,
  bostanMoriEntry,
  subsetZeta,
  divisorZeta,
  subsetConvolutionEntry,
  simplex,
  goldenSectionSearch,
  hillClimbing,
  simpsonIntegration,
];
