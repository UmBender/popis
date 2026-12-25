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
  "dsu-potential": "2 0 0\n110 0\n",
  "dsu-range": "3 1 0\n",
  "interval-set": "6 01\n[1,2)[3,5)[6,9)\n",
  "interval-map": "1 2\n[0,2)=0 [2,4)=1 [4,9)=2 [9,10)=0 \n",
  "monoid-deque": "6 3 6 18 1\n",
  "max-add-segtree": "7 3\n4 3\n",
  "segtree-beats": "12 3\n43 2 13\n",
  "dynamic-segtree-beats": "80 5\n2000010 3\n",
  "rollback-segtree": "3 3\n6\n3\n1\n",
  "prefix-sum-2d": "28 45 0\n",
  "suffix-max": "9 6 2 - \n",
  "fenwick-2d-offline": "12 2\n",
  "cartesian-tree": "1 3 1 -1 3 \n-1 2 0 4 2 \n",
  "xor-trie": "1 7 6 2\n1 0 2\n",
  "wavelet-matrix": "1 9\n4\n2\n4 9\n",
  "wavelet-rectangle": "70\n35\n80\n",
  "persistent-treap": "abcde cdeab cdeabde\nd 14\n",
  "static-cht": "5 2 7\n-inf: -1x + 0\n-1: 0x + 2\n3: 1x + 0\n",
  "ordered-set": "2\n20\n1\n2 e\n",
  "hash-map": "3 3\n1 2\n5 9\n",
  "mergeable-heap": "4 0 9\n12\n9 2\n2\n",
  rope: "9 0 4 5 1 2 3 \n9 1\n",
  "gnu-bitset": "3 64 99 \n5 69 \n70 0\n",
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
    source: "ede72c79e5c59b2816274ba07ba51e2da5987a7afea609ebd0e66943db2ffbab",
    stress: "passed",
  },
  "line-container": {
    source: "92e5bac8c83de4ecd547e125713752498396182c1e8065b4ff56dba98e496176",
    stress: "passed",
  },
  "dsu-potential": {
    source: "60a4b3806817d192332e0a750e8a6a17024d286a4aec2030db2370b63a5e1157",
    stress: "passed",
  },
  "dsu-range": {
    source: "152db5c439ab3795e1b2a6cfdb40a783905070b9b885554d6c887fde1bf5728b",
    stress: "passed",
  },
  "interval-set": {
    source: "319bfe9c8602f39412cd35e02a590972ea87814ca95dd3fa4533ddeac25f9bb6",
    stress: "passed",
  },
  "interval-map": {
    source: "031ab922ea237af850350019836119f6d04c757ffc7418220d14533f4af6b85b",
    stress: "passed",
  },
  "monoid-deque": {
    source: "2462e752e3d3b9f3e286e2bd08599ee774eb98cde756f229082e7af6f92354e4",
    stress: "passed",
  },
  "max-add-segtree": {
    source: "9c76289ef5a748531550a1f84891780c57c8a6bd96a33029c98eb7d579d9eba9",
    stress: "passed",
  },
  "segtree-beats": {
    source: "af6221a3402a93c04ede2d5bf7a067d8966525695fa882a98f25c2861eac733f",
    stress: "passed",
  },
  "dynamic-segtree-beats": {
    source: "3ad4ce290269c3994f23bdbfb77f71e4ce489064e3b00923ace28c6fcd6d0182",
    stress: "passed",
  },
  "rollback-segtree": {
    source: "e1e03d05b4f342453275d2a6a2fabdc6c71a065a3025faccdd6c2ba4d59755ea",
    stress: "passed",
  },
  "prefix-sum-2d": {
    source: "9a58abcd477b26b2715ba9a85d0ea538720885984a5a93ca47dd3cfa1a4d1b0a",
    stress: "passed",
  },
  "suffix-max": {
    source: "455cae98d210d19202e78c92564eb2ee503d90a669d89787540162693f0649b6",
    stress: "passed",
  },
  "fenwick-2d-offline": {
    source: "e2535954afbf139ee29da7b4352d5ae4a88fd5b4db3b07f48ccd2cecc660a5f3",
    stress: "passed",
  },
  "cartesian-tree": {
    source: "33466d06176d4d98321becc99f3ea4c3dc882a55873db6a45243a08d617ecde9",
    stress: "passed",
  },
  "xor-trie": {
    source: "2c6478262806fc9f245637134bebc0b741a9be51e7093e16789b18ee179afde5",
    stress: "passed",
  },
  "wavelet-matrix": {
    source: "3ad21d05fce9a49a295954fa40dfb55455c90cda9676fb1d07eaab7b50637363",
    stress: "passed",
  },
  "wavelet-rectangle": {
    source: "462f45a9223ab5d30a6d203d3ef06c24b9417dfa8bf974144cdaed649bfeefa8",
    stress: "passed",
  },
  "persistent-treap": {
    source: "97cb82fb5b17042614e839bcda0de7816fbd87670c24bbb9583b8aeafc2847cc",
    stress: "passed",
  },
  "static-cht": {
    source: "efb51bd778885b731c3cfb2c8c62c54e8085cb87e1645709e7d30fd4e92ff730",
    stress: "passed",
  },
  "ordered-set": {
    source: "4f368fd41668676ee963968816c3a1f8a27e34a33217ffe4234f1cdc8617c05c",
    stress: "passed",
  },
  "hash-map": {
    source: "6c45f786f121e1304722cebfd8d6d574dbb17017fd35abf6bbee4397c80f3ba5",
    stress: "passed",
  },
  "mergeable-heap": {
    source: "27b62e370153740bacbc741ed3cb66372532fe28019be7452545129446b99c48",
    stress: "passed",
  },
  rope: {
    source: "a3b89e1a086a9d170860b7609b5b3a8c9f921e4fc505278744f593bc04e156dc",
    stress: "passed",
  },
  "gnu-bitset": {
    source: "a909b214460a4de5edf8d7579dd7d4ebf3ba79a8a6160bcfd9043e259200ac88",
    stress: "passed",
  },
} as const;
