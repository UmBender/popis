// SPDX-License-Identifier: MIT
// Title: Segment tree with rollback
// Description: Range chmax, range min, and undo back to any earlier snapshot.
// Usage:
//   RollbackSegtree seg(a);    // a: vector<long long>
//   seg.chmax(l, r, x);        // a[i] = max(a[i], x) for i in [l, r)
//   seg.min(l, r);             // LLONG_MAX when empty
//   int s = seg.snapshot(); ... seg.rollback(s);   // undoes everything after s
struct RollbackSegtree {
    struct Saved {
        int p;
        long long value, tag;
    };
    int n;
    // t[p]: minimum of the node; lz[p]: lower bound of the whole node, never pushed down
    vector<long long> t, lz;
    vector<Saved> history;
    RollbackSegtree(const vector<long long> &a)
        : n(a.size()), t(4 * std::max(n, 1), LLONG_MAX), lz(t.size(), LLONG_MIN) {
        if (n) build(a, 1, 0, n);
    }
    void chmax(int l, int r, long long x) { update(l, r, x, 1, 0, n); }
    long long min(int l, int r) const { return query(l, r, 1, 0, n); }
    int snapshot() const { return history.size(); }
    void rollback(int s) {
        while ((int)history.size() > s) {
            Saved old = history.back();
            history.pop_back();
            t[old.p] = old.value, lz[old.p] = old.tag;
        }
    }

    void build(const vector<long long> &a, int p, int l, int r) {
        if (r - l == 1) {
            t[p] = a[l];
            return;
        }
        int m = (l + r) / 2;
        build(a, 2 * p, l, m), build(a, 2 * p + 1, m, r);
        t[p] = std::min(t[2 * p], t[2 * p + 1]);
    }
    void write(int p, long long value, long long tag) {
        if (value == t[p] && tag == lz[p]) return;
        history.push_back({p, t[p], lz[p]});
        t[p] = value, lz[p] = tag;
    }
    void update(int l, int r, long long x, int p, int a, int b) {
        if (r <= a || b <= l || t[p] >= x) return;
        if (l <= a && b <= r) return write(p, x, x);
        int m = (a + b) / 2;
        update(l, r, x, 2 * p, a, m), update(l, r, x, 2 * p + 1, m, b);
        write(p, std::max(lz[p], std::min(t[2 * p], t[2 * p + 1])), lz[p]);
    }
    long long query(int l, int r, int p, int a, int b) const {
        if (r <= a || b <= l) return LLONG_MAX;
        if (l <= a && b <= r) return t[p];
        int m = (a + b) / 2;
        return std::max(lz[p], std::min(query(l, r, 2 * p, a, m), query(l, r, 2 * p + 1, m, b)));
    }
};
