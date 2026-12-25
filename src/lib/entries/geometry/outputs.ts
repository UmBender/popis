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
  "line-distance": "4.00 5.00\n1.00 0.00\n-1 0\n",
  "line-intersection": "1 0.5 0.5\n0\n-1\n",
  "line-projection": "1 1 | 0 2\n6 6 | 7 5\n3 3 | 3 3\n",
  "linear-transformation": "10 12\n8 10\n6 16\n",
  "angle-sort": "(-1 -1) (0 -1) (0 0) (1 0) (2 2) (1 1) (0 1) (-1 0) \n",
  circumcircle: "2.000 3.000 3.606\n2.000 1.500 2.500\n4.000 -3.000 5.000\n",
  "enclosing-circle": "3.000 0.000 3.000\n2.000 1.500 2.500\n5.000 5.000 0.000\nempty\n",
  "circle-line":
    "2 (-4.000 3.000) (4.000 3.000)\n2 (4.000 3.000) (-4.000 3.000)\n1 (5.000 0.000)\n0\n",
  "circle-circle":
    "2 (3.000 4.000) (3.000 -4.000) area 22.365\n1 (5.000 0.000) area 0.000\n1 (5.000 0.000) area 28.274\n0 area 3.142\n0 area 0.000\n",
  "circle-tangents":
    "outer 2 (0.000 3.000)-(10.000 3.000) (0.000 -3.000)-(10.000 -3.000)\ninner 2 (1.800 2.400)-(8.200 -2.400) (1.800 -2.400)-(8.200 2.400)\ninner 1 (3.000 0.000)-(3.000 0.000)\nouter 2 (1.800 2.400)-(5.000 0.000) (1.800 -2.400)-(5.000 0.000)\n",
  "halfplane-intersection": "4 0\n0 4\n0 0\n",
  "minkowski-sum": "0 0\n3 0\n3 1\n1 3\n0 3\n",
  "line-hull-intersection": "2\n3 0\n1 2\n",
  "polygon-union": "28\n",
  "rectangle-union": "24\n24\n",
  "manhattan-mst": "13 4\n1-4 0-1 1-2 0-3 \n",
  "kd-tree": "1 5\n3 18\n",
  "planar-faces": "0 1 2 | 2A = 16\n0 2 3 | 2A = 16\n0 3 2 4 2 1 | 2A = -32\n",
  delaunay: "014 043 124 234 \n8\n",
  "point-3d": "0\n0 0 2\n6 3 2\n4 3\n3.000 1.000 2.000\n0.577 0.577 0.577\n",
  "polyhedron-volume": "24\n4.00\n-4.00\n",
  "hull-3d": "12 faces, 8 vertices\n0 faces for a flat square\n",
  "spherical-distance": "10007.543\n20015.087\n6671.696\n",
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
  "line-distance": {
    source: "ef6d57b462a2278c70eb43f2b1ea25e4ef024d3c9a51922d944573c7c429cadf",
    stress: "passed",
  },
  "line-intersection": {
    source: "68fbe1e89a8a6511e827313fda7ea27c59b07a060e984da8c915558ec259c59f",
    stress: "passed",
  },
  "line-projection": {
    source: "8faa8c6551ef04c286ed9705059bd9e107f85f90ac22778b71985506f953ca24",
    stress: "passed",
  },
  "linear-transformation": {
    source: "c7dd9937ef7ff34f069dfe3b905986480703b91b8403b7878697f3e878577cb6",
    stress: "passed",
  },
  "angle-sort": {
    source: "9179fb6e046651ee9bf15ee58b55b00627827fb9ca874e3eb7e9fd5e72d8bffb",
    stress: "passed",
  },
  circumcircle: {
    source: "23ecac906b576b6173634a9dc6a25a11518f492c7238d20e5538149d0ef71ada",
    stress: "passed",
  },
  "enclosing-circle": {
    source: "c8eacee526a908968fb1af8f9ba03cc82e1c574ac9173892f839bd4b3a33293e",
    stress: "passed",
  },
  "circle-line": {
    source: "4bc1ae1f82ff0a627d6e93ba8f5d445ec86c530e86f22b6f2f015168cf4107fe",
    stress: "passed",
  },
  "circle-circle": {
    source: "be3a79339b8d3bb6506b9d918fa52b8de597394fe32be50dc41baae1afca914f",
    stress: "passed",
  },
  "circle-tangents": {
    source: "ab619b31cbb03a5c33299010b8efb2b78476996f8bd287bf500d0905770ce8d0",
    stress: "passed",
  },
  "halfplane-intersection": {
    source: "e00870d54dc807dd79d83761d704bc4f75ca777e14d4d042ad721cafa4e925ae",
    stress: "passed",
  },
  "minkowski-sum": {
    source: "1ca91481b503d7865bb14cfd6e1838f6b7ef0523aae06797f47a9fbfd9fc6e50",
    stress: "passed",
  },
  "line-hull-intersection": {
    source: "bd29fb5acefc20a15db501f1dfb1aa42a00a896ec570e44a6ea879ec5a9aa736",
    stress: "passed",
  },
  "polygon-union": {
    source: "0a7fdc02a53884f120a7fc144d76ad139c26b1d2c65fb0131516d42b5c24b348",
    stress: "passed",
  },
  "rectangle-union": {
    source: "01da02de776c65f83db82b5b8199d8775fd5b72badb5e05794abcff9911e4118",
    stress: "passed",
  },
  "manhattan-mst": {
    source: "29646f9b8bd5bbbfdb6b4e8b75e79e172ac19960078b609fd6d3671de51e9fe2",
    stress: "passed",
  },
  "kd-tree": {
    source: "d13ac91a7264d5e07b0e535e732e440cad832f9fd1c490b8a629135734914156",
    stress: "passed",
  },
  "planar-faces": {
    source: "af6eea37bd444d69c20f1d12d2cb6d363743091e7cc4ddba035175b72ad3cb0a",
    stress: "passed",
  },
  delaunay: {
    source: "a80603bad99099911248567378e18a866f6d1f9f23f5ac8b4a3df8ff930c9208",
    stress: "passed",
  },
  "point-3d": {
    source: "21be016a58af81c4f877b7bf61a650c042633d7fb5fd6c4a76415a9b88c4982b",
    stress: "passed",
  },
  "polyhedron-volume": {
    source: "dff305f5c78d3ab561c172e8767a6cbb689df300e869f924d82000a6b97ab8b0",
    stress: "passed",
  },
  "hull-3d": {
    source: "32326f521212050d070f37e76b62b3cc8656cc480eb8a37c0a57266fddf95ddf",
    stress: "passed",
  },
  "spherical-distance": {
    source: "dd289f7ac047290d1f7572d0c9675b98cac5a3b536c6072f9fc80d56c8bbb1dd",
    stress: "passed",
  },
} as const;
