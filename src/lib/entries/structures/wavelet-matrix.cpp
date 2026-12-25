// SPDX-License-Identifier: MIT
// Title: Wavelet matrix
// Description: Kth element, counts by value, predecessor and successor of a range, on a static array of non-negative values.
// Usage:
//   WaveletMatrix wm(a);                // a[i] >= 0
//   wm.kth(l, r, k)                     // a[l, r) sorted, position k; requires 0 <= k < r - l
//   wm.countLess(l, r, x)               // how many of a[l, r) are < x
//   wm.countEqual(l, r, x)              // how many of a[l, r) are == x
//   wm.prev(l, r, x)                    // largest value of a[l, r) that is < x, or -1
//   wm.next(l, r, x)                    // smallest value of a[l, r) that is >= x, or -1
//   In [lo, hi): wm.countLess(l, r, hi) - wm.countLess(l, r, lo).
// Complexity: O(n log C) build and memory, O(log C) per query, C = largest value.
// Verify: https://judge.yosupo.jp/problem/range_kth_smallest
struct WaveletMatrix {
    int n, bits = 1;
    vector<vector<int>> zeros;  // zeros[b][i]: how many of the first i elements at level b have bit b off
    explicit WaveletMatrix(const vector<long long> &a) : n((int)a.size()) {
        for (long long x : a)
            while (x >> bits) bits++;
        zeros.assign(bits, vector<int>(n + 1));
        vector<long long> cur = a;
        for (int b = bits - 1; b >= 0; b--) {
            for (int i = 0; i < n; i++) zeros[b][i + 1] = zeros[b][i] + !(cur[i] >> b & 1);
            // the next level sees the zeros first, then the ones, each in their current order
            stable_partition(cur.begin(), cur.end(), [&](long long x) { return !(x >> b & 1); });
        }
    }
    // position, at the level below b, of the first element from i on that goes to side `bit`
    int down(int b, int i, int bit) const { return bit ? zeros[b][n] + i - zeros[b][i] : zeros[b][i]; }
    long long kth(int l, int r, int k) const {
        long long x = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int z = zeros[b][r] - zeros[b][l], bit = k >= z;
            if (bit) k -= z, x |= 1LL << b;
            l = down(b, l, bit), r = down(b, r, bit);
        }
        return x;
    }
    int countLess(int l, int r, long long x) const {
        if (x <= 0) return 0;
        if (x >> bits) return r - l;
        int total = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int bit = x >> b & 1;
            if (bit) total += zeros[b][r] - zeros[b][l];
            l = down(b, l, bit), r = down(b, r, bit);
        }
        return total;
    }
    int countEqual(int l, int r, long long x) const {
        if (x < 0 || x >> bits) return 0;
        for (int b = bits - 1; b >= 0; b--) l = down(b, l, x >> b & 1), r = down(b, r, x >> b & 1);
        return r - l;
    }
    long long prev(int l, int r, long long x) const {
        int c = countLess(l, r, x);
        return c ? kth(l, r, c - 1) : -1;
    }
    long long next(int l, int r, long long x) const {
        int c = countLess(l, r, x);
        return c < r - l ? kth(l, r, c) : -1;
    }
};
