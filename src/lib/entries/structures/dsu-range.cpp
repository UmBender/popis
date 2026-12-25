// SPDX-License-Identifier: MIT
// Title: DSU over parallel ranges
// Description: Union-find that unites a+i with b+i for a whole range at once, one DSU per power of two.
// Usage:
//   RangeDsu dsu(n);
//   dsu.unite(a, b, len, f)   unites a+i with b+i for 0 <= i < len; calls f(x, y) on every
//                             effective union (x stays, y is absorbed)
//   dsu.find(x);  dsu.same(x, y)
// Complexity: O(n log n) unions in total plus O(1) finds per call; O(n log n) memory.
// Verify: https://judge.yosupo.jp/problem/range_parallel_unionfind
struct RangeDsu {
    vector<vector<int>> p;  // p[k]: DSU over the blocks [i, i + 2^k); a root holds -size
    RangeDsu(int n = 0) {
        for (int k = 0; k == 0 || (1 << k) <= n; k++) p.emplace_back(n - (1 << k) + 1, -1);
    }
    int root(int k, int x) {
        while (p[k][x] >= 0) {
            if (p[k][p[k][x]] >= 0) p[k][x] = p[k][p[k][x]];
            x = p[k][x];
        }
        return x;
    }
    // unites the blocks of length 2^k at a and b, then their halves
    template <class F> void join(int k, int a, int b, F &f) {
        int x = root(k, a), y = root(k, b);
        if (x == y) return;
        if (p[k][x] > p[k][y]) swap(x, y);
        p[k][x] += p[k][y], p[k][y] = x;
        if (k == 0) {
            f(x, y);
            return;
        }
        join(k - 1, a, b, f);
        join(k - 1, a + (1 << (k - 1)), b + (1 << (k - 1)), f);
    }
    template <class F> void unite(int a, int b, int len, F f) {
        if (len <= 0) return;
        int k = __lg(len), shift = len - (1 << k);  // two blocks cover the range
        join(k, a, b, f);
        join(k, a + shift, b + shift, f);
    }
    int find(int x) { return root(0, x); }
    bool same(int x, int y) { return find(x) == find(y); }
};
