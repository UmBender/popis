// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  "contest-template": "6\n6\n",
  "file-hash": "8f35d2cd\n",
  "fast-input": "13\nfim\nda\nlista\n",
  "bump-allocator": "5 4 1 \n8\n",
  "simd-loops": "4000000006 2000000000\n",
};
export const checks = {
  "contest-template": {
    source: "a2a554477e7cc0b7b60c53c4c112f87c9f2d00e2be8cee4de10c2e94e87f5e16",
    stress: "passed",
  },
  "file-hash": {
    source: "93f176445df31bcd57687baf09ab191e06864423e6f13a7717ee35a54f89636c",
    stress: "passed",
  },
  "fast-input": {
    source: "59703c3c9cd56d96fac767d3f4496823efe327882a930941f7e3860a19983266",
    stress: "passed",
  },
  "bump-allocator": {
    source: "6ab7b90fdd25f5a516d9f68cdab8fcf8c6b41a236129bb3c5bf60d45217f60e4",
    stress: "passed",
  },
  "simd-loops": {
    source: "90bfdcf3db5ac829d64647c22acea5bfd33269c91247611f1320aacb2d3c1101",
    stress: "passed",
  },
} as const;
