// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  "binary-search": "3\n6\n",
  lis: "1 4 5 9 \n1 1 2 1 3 4 2 \n",
  knapsack: "0 0 3 4 5 7 8 \n",
  "count-inversions": "3\n2\n10\n",
  mo: "2\n3\n4\n1\n",
  "dnc-dp": "81\n45\n27\n",
};
export const checks = {
  "binary-search": {
    source: "84fefc31deae64a10c6ca5a55a14b2f1a9223218cdd5bbd5ffece48ae55d1ebe",
    stress: "passed",
  },
  lis: {
    source: "4aee628c806582c9c5f4c7cd0d385b86cea558590d485bd56a60c98918957fae",
    stress: "passed",
  },
  knapsack: {
    source: "a772a82f5327b980875c9daca73ea29ad781268d1cd8485622377dfec23868eb",
    stress: "passed",
  },
  "count-inversions": {
    source: "a3f7b80eb71f054f1027019124f5a7ffbdc5e7a6859c5b97981a1ea3e5d5edaf",
    stress: "passed",
  },
  mo: {
    source: "d336ec63b0b29ae052feeb6cfce83949cf88fa0229a678635eb7cbcf3a02e6a6",
    stress: "passed",
  },
  "dnc-dp": {
    source: "724dfaf8256c1c69880785983c939168f79d14b32621120e4a6af7fdfe2510d3",
    stress: "passed",
  },
} as const;
