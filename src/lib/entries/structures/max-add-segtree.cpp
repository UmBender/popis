// SPDX-License-Identifier: MIT
// Title: Range add, range max segment tree
// Description: Adds v to every position of [l, r) and returns the maximum of [l, r), without pushing.
// Usage:
//   MaxAddSegtree seg(n);      // n zeros
//   seg.add(l, r, v);          // a[i] += v for i in [l, r)
//   seg.max(l, r);             // LLONG_MIN when empty
struct MaxAddSegtree {
    int n;
    // t[p]: maximum of the node counting the adds at p and below; lz[p]: added to the whole node
    vector<long long> t, lz;
    MaxAddSegtree(int n) : n(n), t(4 * std::max(n, 1)), lz(t.size()) {}
    void add(int l, int r, long long v) { update(l, r, v, 1, 0, n); }
    long long max(int l, int r) const { return query(l, r, 1, 0, n); }

    void update(int l, int r, long long v, int p, int a, int b) {
        if (r <= a || b <= l) return;
        if (l <= a && b <= r) {
            t[p] += v, lz[p] += v;
            return;
        }
        int m = (a + b) / 2;
        update(l, r, v, 2 * p, a, m), update(l, r, v, 2 * p + 1, m, b);
        t[p] = std::max(t[2 * p], t[2 * p + 1]) + lz[p];
    }
    long long query(int l, int r, int p, int a, int b) const {
        if (r <= a || b <= l) return LLONG_MIN;
        if (l <= a && b <= r) return t[p];
        int m = (a + b) / 2;
        long long best = std::max(query(l, r, 2 * p, a, m), query(l, r, 2 * p + 1, m, b));
        return best == LLONG_MIN ? best : best + lz[p];
    }
};
