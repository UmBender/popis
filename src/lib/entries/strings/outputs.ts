// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  kmp: "ocorre em 0\nocorre em 4\nmenor período: 4\n",
  "z-function": "z: 7 1 0 0 3 1 0\nocorre em 0\nocorre em 4\n",
  "string-hashing": "iguais\nmaior prefixo comum em 0 e 7: 4\nsufixo encontrado\n",
  trie: "cópias de casa: 2\ncom prefixo cas: 3\ndepois de apagar: 1 3\n",
  "aho-corasick":
    "he: 2\nshe: 2\nhers: 1\nhis: 0\nterminam em 3: 2\nterminam em 5: 1\nterminam em 7: 2\n",
  "suffix-array":
    "5 a 0\n3 ana 1\n1 anana 3\n0 banana 0\n4 na 0\n2 nana 2\nsubstrings distintas: 15\n",
  manacher:
    "maior palíndromo: abba em [1, 5)\n[5, 8) é palíndromo? sim\nsubstrings palíndromas: 11\n",
  "suffix-automaton":
    "contém cbc: sim\ncontém ca: não\nocorrências de bc: 2\nsubstrings distintas: 12\n",
  "min-rotation": "começa em 1\nmenor rotação: aabaab\ncasa e saca: a mesma string circular\n",
  lyndon: "fatores: b an an a\nmenor sufixo: a\n",
  "palindromic-tree":
    "maior sufixo de a: a\nmaior sufixo de ab: b\nmaior sufixo de aba: aba\nmaior sufixo de abaa: aa\npalíndromos distintos: 4\nsubstrings palíndromas: 6\n",
  "longest-common-substring": '3 letras, em 1 e 1: "ana"\n0 letras, em 0 e 0: ""\n',
  "suffix-tree":
    "nós: 7\naresta a, sufixos abaixo: 3\naresta banana, sufixos abaixo: 1\naresta na, sufixos abaixo: 2\ncontém nan: sim\nana começa em: 1 3\n",
  "string-runs":
    "ississi em [1, 8), período 3\nss em [2, 4), período 1\nss em [5, 7), período 1\npp em [8, 10), período 1\nocorrências de quadrados: 5\n",
  "concat-hash":
    "ab + ra == abra? sim\nra + ab == abra? não\nmontada em pedaços: igual, 11 letras\n",
};
export const checks = {
  kmp: {
    source: "63f4f81104e3f551c3f8ae648c1f9c4f42102b7046175791c5b60e6a482bad79",
    stress: "passed",
  },
  "z-function": {
    source: "e720d560cdb4deeae7830d26d2a4ffb6491fb5826f6edcb5479c8d59bc0089ff",
    stress: "passed",
  },
  "string-hashing": {
    source: "86d5d3a35d5f38516f1ae59933027cb146c2526f2b3c45c6c6db19ea3d17fa43",
    stress: "passed",
  },
  trie: {
    source: "9cd5026e761bd9935065cfe4774aed3d19bac5c500e6016eaaf95f1d470fcc88",
    stress: "passed",
  },
  "aho-corasick": {
    source: "09663ac8b25ba9ad355174441f847659f4cbce4e9b688657d18e47620ff6f21e",
    stress: "passed",
  },
  "suffix-array": {
    source: "0c6479446561ecc5fad7c48c17a1ec661cc1474ed5d2dcd34fe802263a0a797d",
    stress: "passed",
  },
  manacher: {
    source: "8e8fa8b1c7b4322e3c2c1533d248ff02c5b9af77a645779d1e98d378d38aa0e2",
    stress: "passed",
  },
  "suffix-automaton": {
    source: "e7560ef25517d3288ec2d78414fdaeef331d586b2369fb62da41e9b1f80323b6",
    stress: "passed",
  },
  "min-rotation": {
    source: "8a0c68af297dbf176e094baded75e8aafd19ed1e5ccd1cf2aece6a1cabdb7649",
    stress: "passed",
  },
  lyndon: {
    source: "98a86071b71578c4677f771b4a8952c09caab1f4051a35cce490d2959762ef65",
    stress: "passed",
  },
  "palindromic-tree": {
    source: "bc0412bf54ff4f0e83f6ffdae0e3167cdb9ac2016e1f6cf3878a18d03cdba1e0",
    stress: "passed",
  },
  "longest-common-substring": {
    source: "0e46d133d61ceb68ba64d64c27918d44c858df72572be26f59f8e3df9e160607",
    stress: "passed",
  },
  "suffix-tree": {
    source: "95a1ed337c02f41f48e9e2caf54aa07d9c1780f6461c3784388ccce76339e4c6",
    stress: "passed",
  },
  "string-runs": {
    source: "93ab6ce6f1ac53445b405a05d309ba90a3fdb60fcada4544513b61914e1f85f4",
    stress: "passed",
  },
  "concat-hash": {
    source: "918864846f73977cd280219aaac5c18d71c65f98f30a145f28cbdeb62dc873dc",
    stress: "passed",
  },
} as const;
