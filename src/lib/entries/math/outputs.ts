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
  "xor-basis": "1 1 0 \n2 4\n6 7\n1 1 0\n0 3 5 6 \n",
  "gaussian-elimination": "1 2 1 3\n1 1 2\n4 0 0 \n5 1 0 \n4 0 1 \n0\n",
  "discrete-log": "3\n3\n-1\n0\n0\n316884446\n",
  fft: "4 13 22 15 \n0.25 0.5 0.25 \n",
  "xor-convolution": "70 68 62 60 \n0 0 \n",
  determinant: "5\n1000000006\n4\n",
  "solve-linear-binary": "1 3 0\n1 0 1 \n",
  "matrix-inverse": "1 -1\n-1 2\n0\n",
  tridiagonal: "3 4 3 \n",
  "semiring-matrix": "18 37\n10\n",
  "euler-phi": "12 1000000006\n1 1 2 2 4 2 6 4 6 4\n1 -1 -1 0 -1 1 -1 0 0 1\n",
  "floor-sum": "3 18\n-7\n61728393506172853\n",
  "min-mod-linear": "1 1\n10358159 999929\n",
  "mod-sqrt": "3 -1\n5\n116195171 2\n",
  "totient-mobius-sums": "303963552392 212\n607927104783\n",
  "continued-fractions": "3/1 22/7 355/113 \n3/8\n",
  "fraction-binary-search": "5/7\n577/816\n665857/941664\n",
  "fast-mod": "383419790\n932051909 0\n",
  "segmented-sieve": "999999999937 999999999959 999999999961 999999999989 \n78498 999983\n",
  "permutation-index": "4\n4 0 3 1 2 \n1234567890123456789\n",
  "lagrange-interpolation": "101\n163183\n",
  "lagrange-polynomial": "1 2 3 \n",
  "berlekamp-massey": "1 1 \n",
  "linear-recurrence": "55 209783453\n",
  polynomial: "2 3 2\n-2 0\n2 5\n",
  "polynomial-roots": "-3.0000 1.0000 2.0000 \n1.4142\n",
  "power-series": "1 1 2 3 5 8 \n1 3 2 0 \n0 0 0 1 3 3 1 \n",
  "bostan-mori": "55 23849548\n",
  "subset-zeta": "1 3 4 10 \n10 6 7 4 \n3 18 \n13 8 \n",
  "divisor-zeta": "1 2 2 3 2 4 \n6 3 2 1 1 1 \n23 7 3 1 1 1 \n1 3 3 5 3 9 \n",
  "subset-convolution": "5 16 22 60 \n",
  simplex: "36.000 2.000 6.000\n",
  "golden-section-search": "2.0000 4.0000\n",
  "hill-climbing": "3.000 3.000 15.556\n",
  "simpson-integration": "2.000000\n3.141593\n",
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
  "xor-basis": {
    source: "ed05f068bda576f091ebbe35a5ba69f48d7e6ae6ec185ebfc0d34ec15d3a1e0e",
    stress: "passed",
  },
  "gaussian-elimination": {
    source: "539f691a064661aa26b3544b6c651e8ca45727b08896c7867bfcf25a0c0fc88d",
    stress: "passed",
  },
  "discrete-log": {
    source: "8b4ac305f7587910b8ffe0bde4cf514810e1d51a0e3d04ce7138e74f99de6c91",
    stress: "passed",
  },
  fft: {
    source: "e62ff4e489c3c47ad544eb14e5d570c9fd92f89bd92f7c416ba1053e85b50ec4",
    stress: "passed",
  },
  "xor-convolution": {
    source: "91482f81b128f6e2bcc774cb822892bb646238b096d914ad3f3ba79a2bda900d",
    stress: "passed",
  },
  determinant: {
    source: "4cc255329d5354f32f74a5c390435c64594a139f194db913fd9af62407785f5e",
    stress: "passed",
  },
  "solve-linear-binary": {
    source: "bc8c3e4346b7da90583c188457654aa61e2e486ad794d92ba1ad37a695babd68",
    stress: "passed",
  },
  "matrix-inverse": {
    source: "0b96f55926b8541ec1ce63b08e1f9ba72f256b4e0b9d496a9a966f562ba78969",
    stress: "passed",
  },
  tridiagonal: {
    source: "6905de41a5dec2cae8bfb757aac730754ea2ad511c1bd83d4260f6cee1ec8d94",
    stress: "passed",
  },
  "semiring-matrix": {
    source: "c1d664ec99dafaf600482abf36bc34495855703e3843cd7c9e97086605054124",
    stress: "passed",
  },
  "euler-phi": {
    source: "3d23f48d1edc2014bd588941ae62eb854b7819697bfd0b835337f51a9ec9ac81",
    stress: "passed",
  },
  "floor-sum": {
    source: "216b838b510320f1043213d6c091bf593f28ab17ef4edbf74d1f20a9c3f94e0a",
    stress: "passed",
  },
  "min-mod-linear": {
    source: "810932b6f8286a1a608acba3842ba69eb1b9b69a1bfef973ff38bb63599efb55",
    stress: "passed",
  },
  "mod-sqrt": {
    source: "bf7c9afd73348bfcde14ae94ad9c98fd50cdeb7248a865d81f53f944b5fa47dd",
    stress: "passed",
  },
  "totient-mobius-sums": {
    source: "a3731893b30c4f38c1e0dfddb02c8daf87c8e41c648261238824391621342ec0",
    stress: "passed",
  },
  "continued-fractions": {
    source: "57508c31c908c543948ad14532393183127b3a626a746f912720ed5bdc5e060f",
    stress: "passed",
  },
  "fraction-binary-search": {
    source: "18cbd060a06214e3315bbd976c551d7c7ff653784826760f4b40f8a008498d24",
    stress: "passed",
  },
  "fast-mod": {
    source: "0266c7597f84e0c0aec412b6c0e06300a6862b73a7178b0aac9ae13c5916d350",
    stress: "passed",
  },
  "segmented-sieve": {
    source: "01e9d2c2f19bcd03c5429db94698aa60d1de6437b41550e9dd19292c3194c652",
    stress: "passed",
  },
  "permutation-index": {
    source: "3e526c86e60e0dbf7591d776a6c08eabaa1eb3feb25156be3764a893bcc7ba6d",
    stress: "passed",
  },
  "lagrange-interpolation": {
    source: "6823563bfe75cc71b310963110c236dc2e5383120ff951f9f812fa0f28ddd5d9",
    stress: "passed",
  },
  "lagrange-polynomial": {
    source: "3d1b156d2bb1efe0c675208e1d3b78f3d12a66828f16787a76197a4001826ca2",
    stress: "passed",
  },
  "berlekamp-massey": {
    source: "ed30eb51ef2dcd51c1b4b29e5ed3a0e129588e7376627bf59590d133441aa447",
    stress: "passed",
  },
  "linear-recurrence": {
    source: "01acf85dd1002976f622dbba970c585c181dcdbaef00bc4febe3c32a95a49c82",
    stress: "passed",
  },
  polynomial: {
    source: "f6d9d550a18cc45e81ef19dca09a6f45a61769587d246665995d8b6f883ae0f4",
    stress: "passed",
  },
  "polynomial-roots": {
    source: "da6a46221ed13676ae54cc0d18f02531581392a8a69cec7fc79f11158b46b7ba",
    stress: "passed",
  },
  "power-series": {
    source: "f10d1cf7fa94d279b8ba3d8ae352ccbd4446923173cccb1a8f7273533769cc14",
    stress: "passed",
  },
  "bostan-mori": {
    source: "3272f01a178a42abc4f151a038fbaa6e495b4d194e0b43139969acae40f0d3c3",
    stress: "passed",
  },
  "subset-zeta": {
    source: "434381a262ec9d06b133d0a956e2d74d571a1b79c00232ac5cfb9482d896fe78",
    stress: "passed",
  },
  "divisor-zeta": {
    source: "4762fd423571de3f5b45a9f817a1515bad850bd8f248ec7d1b451ac1e272aa86",
    stress: "passed",
  },
  "subset-convolution": {
    source: "9de5536653a84ccf23730b452d16cdd6d37ff4200a5a7e586134f50cebbc8f47",
    stress: "passed",
  },
  simplex: {
    source: "43ce290e03513b193fca3dc412a46b98ff0eaa0a26e832637a22e134a689be24",
    stress: "passed",
  },
  "golden-section-search": {
    source: "0d2be5a300aa5c429f332f772d51cdfe5e1419512b17ed8f9f93599d88a89213",
    stress: "passed",
  },
  "hill-climbing": {
    source: "21b72b7d7695f3d0d7ea8708e7a42fa3e207cda81cad0616886b9a0b2a0af5c6",
    stress: "passed",
  },
  "simpson-integration": {
    source: "6b5a9c0f612e96627f70185b16c54572adf61fc5dc52cda9f38270544a9763a9",
    stress: "passed",
  },
} as const;
