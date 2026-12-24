// Recorded by `npm run lib:oracle` (ADR-T146-1). Do not edit by hand.
export const outputs = {
  dsu: "0-1: uniu\n2-3: uniu\n1-0: já juntos\n1-3: uniu\ncomponentes: 2, tamanho de 2: 4\n",
  "fenwick-tree": "6\n16\n3\n",
  segtree: "6\n12 20\n3\n",
  "lazy-segtree": "8\n28 44\n",
  "sparse-table": "2 4 1\n",
  "merge-sort-tree": "2\n3\n3\n2 9\n",
  "li-chao": "20\n",
  "dsu-rollback": "4 1\n2 1 3\n",
  "fenwick-2d": "7\n9\n8\n",
  treap: "7\n9 1 4 2 5 \n",
  "line-container": "8\n5\n9\n",
};
export const checks = {
  dsu: {
    source: "8f0838546d650ee39be3b85890246724d30804f46fdc54d6064addd96a281d55",
    stress: "passed",
  },
  "fenwick-tree": {
    source: "6f70538c336e406b2ea626dcaacba1ef4a28a798eeeb1f352a4157d1ee6d8e94",
    stress: "passed",
  },
  segtree: {
    source: "7b0d8d1de78927da94acc22c1a76dd169b060b1737886efa1c4b4cce61e8a5e0",
    stress: "passed",
  },
  "lazy-segtree": {
    source: "4b6f2a72fcc0b4f3e2253ffb3a70f5f1fff61876aab73fea647869cd08c2333d",
    stress: "passed",
  },
  "sparse-table": {
    source: "4f43bc021c1fd502ba01730f2a556953b654fb80d212a3d2389915bec128c852",
    stress: "passed",
  },
  "merge-sort-tree": {
    source: "a268a5722e3b526cf97c15a52262706ddaa12a452a9e68717e757c07bbbe86af",
    stress: "passed",
  },
  "li-chao": {
    source: "2bf2a5e9e991e0636ffb8ac441c479a763d0c014aced6d019b211b822b5f7186",
    stress: "passed",
  },
  "dsu-rollback": {
    source: "47f6dcd0a1ea3924712ab4d043974a684dacfb5b0aeba48ee20a97537aa7d255",
    stress: "passed",
  },
  "fenwick-2d": {
    source: "0aa662fe23e06800433c396e2402449a33728fd7a632893a6fdca2f74c85a805",
    stress: "passed",
  },
  treap: {
    source: "9c41de6fdab40e72b44e4aef6bd097f55333532c4f74caf53107b1a9bdc21178",
    stress: "passed",
  },
  "line-container": {
    source: "92e5bac8c83de4ecd547e125713752498396182c1e8065b4ff56dba98e496176",
    stress: "passed",
  },
} as const;
