// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  point: "12 -12 0\n0 25 5 4\n",
  "convex-hull": "0 4 3 1 \n",
  "polygon-area": "12 6\n-12\n",
};
export const checks = {
  point: {
    source: "c5b3a0a4b44dbd1dae3e37e8d25956391370fd77c90d4c8780abcc77acc6ae42",
    stress: "passed",
  },
  "convex-hull": {
    source: "bbedb598fd0dac53005e6de2897fbfef9fb17d368da35d1e008cccfbb1de2d62",
    stress: "passed",
  },
  "polygon-area": {
    source: "73849d0fa5fc8130c73879481685d52717e9fda15fb12a17981f3bde5579289a",
    stress: "passed",
  },
} as const;
