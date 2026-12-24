// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  modint: "2 1 6 3\n2 3\n",
  "pow-mod": "323\n344440097\n5\n",
  "mod-inverse": "1 = 10*(-5) + 17*(3)\n12 -1\n",
  sieve: "25 primos, o maior é 97\n2 2 3 7 \n",
  factorization: "8051: 83 97\n600851475143: 71 839 1471 6857\n1000000007 (primo): 1000000007\n",
  crt: "23 mod 105\n-1\n",
  binomials: "10 20 0\n737009364\n",
  matrix: "55\n209783453\n",
  ntt: "4 13 22 15 \n1 1000000002 6 \n",
};
export const checks = {
  modint: {
    source: "386ace9cf57dc4775992a472d3b9fe6e589d6713bd65311fba535e6b89d948c5",
    stress: "passed",
  },
  "pow-mod": {
    source: "f8c568065053c6b202c718149dca45f4371a0f66832ae5af98ddbec62cc4447d",
    stress: "passed",
  },
  "mod-inverse": {
    source: "7cac37e44380ffd6c7e10128d05fc9a1d7be98fa55494b7fded0afd730aaaaee",
    stress: "passed",
  },
  sieve: {
    source: "2ea7eb3bcfca336617910290fbae60888d5df312c38709c990d3cc1ec1bba6e2",
    stress: "passed",
  },
  factorization: {
    source: "f79c883fe9b3cf3618cf989b1f53cfdc3a6e95ab3bb9fac4f1b7e1557bda8e94",
    stress: "passed",
  },
  crt: {
    source: "c3129d6fc3794d905ee49d7619e205f8f705983aa95b3d6ddd235c63a957c427",
    stress: "passed",
  },
  binomials: {
    source: "0d29b203fdb7f44904f2355db0d928148f792f03f637c467e2a3f2d4c3dc2407",
    stress: "passed",
  },
  matrix: {
    source: "cecb411f99ef32975938084f6be93fa839bb2d871c319bd23c01245b05c552ac",
    stress: "passed",
  },
  ntt: {
    source: "6129b60ee1e3a01157f6082bd996d8a8074d3a8d390f4cc6ed99f83167b6485b",
    stress: "passed",
  },
} as const;
