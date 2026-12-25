// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  point: "12 -12 0\n0 25 5 4\n",
  "convex-hull": "0 4 3 1 \n",
  "polygon-area": "12 6\n-12\n",
  "segment-intersection": "1: (2 2)\n1: (2 0)\n1: (2 0) (3 0)\n0:\n",
  "point-in-polygon": "1 2: 1\n3 2: 0\n3 3: -1\n",
  "closest-pair": "5 2 3\n0 4 5\n",
  "polygon-cut": "(0 0) (1 0) (1 4) (0 4) \n(1 0) (4 0) (4 4) (1 4) \n",
  "polygon-center": "1.3571 1.3571\n1.3571 1.3571\n",
  "point-in-convex": "3 2: 1\n5 1: 0\n6 4: -1\n",
  "hull-diameter": "45 0 2\n",
  "circle-polygon-area": "3.1416\n3.1416\n16.0000\n",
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
  "segment-intersection": {
    source: "444248d7796793777b02e292d0dbf8553b824a8efcbbfb0eaa7e05502bbee83b",
    stress: "passed",
  },
  "point-in-polygon": {
    source: "cf951fc67262d18c11a6a11abb410ee576f56a7bb5edd1af203b9e675d6a51f7",
    stress: "passed",
  },
  "closest-pair": {
    source: "05d66730c92a6bdd803e92b9368deba37365e7718d0767dfe0cff02322019ab3",
    stress: "passed",
  },
  "polygon-cut": {
    source: "165f4e280edc3852f45c0c0674e85b8f749179607f3f17fa0227169ef1998186",
    stress: "passed",
  },
  "polygon-center": {
    source: "001b223ba539ab784379f602408cd168310b2366b6f3f862e3be671c06fcbe94",
    stress: "passed",
  },
  "point-in-convex": {
    source: "bd81887d26f22265b7e7a0c695e733f70a5ab57f2ee514f0def70f8549856721",
    stress: "passed",
  },
  "hull-diameter": {
    source: "5247dd585567d602751905c4db6cad60b24742ff5c8ab0643b97a2b861b4c8b3",
    stress: "passed",
  },
  "circle-polygon-area": {
    source: "a9cc4d4d39298516b0505a205d3ad8eff9ca41b26e4c076959d475c99875cadd",
    stress: "passed",
  },
} as const;
