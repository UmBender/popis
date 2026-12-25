// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  "binary-search": "3\n6\n",
  lis: "1 4 5 9 \n1 1 2 1 3 4 2 \n",
  knapsack: "0 0 3 4 5 7 8 \n",
  "count-inversions": "3\n2\n10\n",
  mo: "2\n3\n4\n1\n",
  "dnc-dp": "81\n45\n27\n",
  "ternary-search": "2\n7\n",
  "knuth-dp": "190\n13\n",
  "offline-deletions": "1\n0\n1\n",
  "lis-3d": "0 1 3 \n7\n0\n",
  "subset-sum-bitset": "0 3 5 6 8 9 11 14 \n1 2 \n",
  "bounded-subset-sum": "16\n24\n0\n",
  "bounded-knapsack": "0 - - 5 6 - 10 11 - \n11\n",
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
  "ternary-search": {
    source: "8066f1a5a87dd9d3a599ab9469f33ef5119d8834658d663942c5847ca553349f",
    stress: "passed",
  },
  "knuth-dp": {
    source: "a27905e3a3484f1e073efe4d9da6f849bb2bcd80ba614d6d3e547423e32decdb",
    stress: "passed",
  },
  "offline-deletions": {
    source: "4306bfbbd432cc11fe7347a03afd6a2c685556c2bf9c7d4c6e44bb50396852e1",
    stress: "passed",
  },
  "lis-3d": {
    source: "0585c69c4c2dbafbb65a866a3dfaf6df254cdafa4f6a74f64eacfe2d7d7d6939",
    stress: "passed",
  },
  "subset-sum-bitset": {
    source: "7db9673ea36daf142bfbb10f7902911ba0d4551e3f8b372a701dc032f4b9ef16",
    stress: "passed",
  },
  "bounded-subset-sum": {
    source: "38d099dd47d61da3e0162d797d0aee0a7fd508b1b39559c7c61a6e01f1786d58",
    stress: "passed",
  },
  "bounded-knapsack": {
    source: "f966aeecf095040936e2c5004f57dfb62e78d1b424179f25479cbded67ce668e",
    stress: "passed",
  },
} as const;
