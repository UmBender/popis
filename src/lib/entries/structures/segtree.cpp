// SPDX-License-Identifier: MIT
// Title: Segment tree
// Description: Generic segment tree over a monoid (op and identity as template functions): point set, range query, binary search.
// Usage:
//   long long add(long long x, long long y) { return x + y; }   long long zero() { return 0; }
//   Segtree<long long, add, zero> seg(n);   Segtree<long long, add, zero> seg(a);   // or seg; empty
//     op(T, T) -> T associative, e() -> T its identity: plain functions outside main (no captures)
//     The ops are part of the type: trees with the same ops are one type (vector of trees,
//     function parameters, declare first and assign later); other ops give another type.
//   seg.set(i, x);  seg.get(i);  seg.query(l, r) (op over [l, r), e if empty);  seg.all();
//   seg.maxRight(l, pred)  largest r with pred(query(l, r)); pred(e) must be true, pred monotone
//   seg.minLeft(r, pred)   smallest l with pred(query(l, r))
//   Plain sum / min / max trees: the sum, min, max variants in the <leader>rl menu.
// Complexity: O(log n) per operation, O(n) build.
// Verify: https://judge.yosupo.jp/problem/point_set_range_composite
template <class T, T (*op)(T, T), T (*e)()> struct Segtree {
    int n, sz;
    vector<T> t;
    Segtree(int n_ = 0) : Segtree(vector<T>(n_, e())) {}
    Segtree(const vector<T> &a) : n((int)a.size()), sz(1) {
        while (sz < n) sz *= 2;
        t.assign(2 * sz, e());
        for (int i = 0; i < n; i++) t[sz + i] = a[i];
        for (int i = sz - 1; i >= 1; i--) pull(i);
    }
    void pull(int i) { t[i] = op(t[2 * i], t[2 * i + 1]); }
    void set(int i, T x) {
        t[i += sz] = x;
        while (i >>= 1) pull(i);
    }
    T get(int i) const { return t[i + sz]; }
    T all() const { return t[1]; }
    T query(int l, int r) const {
        T sl = e(), sr = e();
        for (l += sz, r += sz; l < r; l >>= 1, r >>= 1) {
            if (l & 1) sl = op(sl, t[l++]);
            if (r & 1) sr = op(t[--r], sr);
        }
        return op(sl, sr);
    }
    template <class P> int maxRight(int l, P pred) {
        if (l == n) return n;
        l += sz;
        T s = e();
        do {
            while (l % 2 == 0) l >>= 1;
            if (!pred(op(s, t[l]))) {
                while (l < sz) {
                    l = 2 * l;
                    if (pred(op(s, t[l]))) s = op(s, t[l++]);
                }
                return l - sz;
            }
            s = op(s, t[l++]);
        } while ((l & -l) != l);
        return n;
    }
    template <class P> int minLeft(int r, P pred) {
        if (r == 0) return 0;
        r += sz;
        T s = e();
        do {
            r--;
            while (r > 1 && r % 2) r >>= 1;
            if (!pred(op(t[r], s))) {
                while (r < sz) {
                    r = 2 * r + 1;
                    if (pred(op(t[r], s))) s = op(t[r--], s);
                }
                return r + 1 - sz;
            }
            s = op(t[r], s);
        } while ((r & -r) != r);
        return 0;
    }
};

