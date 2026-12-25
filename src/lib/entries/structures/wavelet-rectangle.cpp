// SPDX-License-Identifier: MIT
// Title: Wavelet matrix with rectangle sums
// Description: Sum of the weights of the positions in [l, r) whose value is in [lo, hi), with weight updates.
// Usage:
//   WaveletRectangle wr(xs, w);         // xs[i] >= 0 is fixed, w[i] is the weight of position i
//   wr.add(i, v)                        // w[i] += v
//   wr.sum(l, r, lo, hi)                // sum of w[i], l <= i < r and lo <= xs[i] < hi
//   Points (x, y): sort by x, pass the y as xs and find l and r by binary search on the x.
// Complexity: O(n log n log C) build, O(n log C) memory, O(log C log n) per add and per sum.
// Verify: https://judge.yosupo.jp/problem/point_add_rectangle_sum
struct WaveletRectangle {
    WaveletMatrix m;
    vector<vector<long long>> tree;  // tree[b]: Fenwick of the weights, in the order below level b
    WaveletRectangle(const vector<long long> &xs, const vector<long long> &w)
        : m(xs), tree(m.bits, vector<long long>(m.n + 1)) {
        for (int i = 0; i < m.n; i++) add(i, w[i]);
    }
    void add(int i, long long v) {
        for (int b = m.bits - 1; b >= 0; b--) {
            i = m.down(b, i, m.zeros[b][i + 1] == m.zeros[b][i]);  // follow the element one level down
            for (int j = i + 1; j <= m.n; j += j & -j) tree[b][j] += v;
        }
    }
    // weights, below level b, of the elements of [l, r) that go to side `bit`
    long long side(int b, int l, int r, int bit) const {
        long long s = 0;
        for (int j = m.down(b, r, bit); j > 0; j &= j - 1) s += tree[b][j];
        for (int j = m.down(b, l, bit); j > 0; j &= j - 1) s -= tree[b][j];
        return s;
    }
    long long below(int l, int r, long long x) const {  // values < x
        if (x <= 0) return 0;
        if (x >> m.bits) return side(m.bits - 1, l, r, 0) + side(m.bits - 1, l, r, 1);
        long long s = 0;
        for (int b = m.bits - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (bit) s += side(b, l, r, 0);
            l = m.down(b, l, bit), r = m.down(b, r, bit);
        }
        return s;
    }
    long long sum(int l, int r, long long lo, long long hi) const {
        return lo < hi ? below(l, r, hi) - below(l, r, lo) : 0;
    }
};
