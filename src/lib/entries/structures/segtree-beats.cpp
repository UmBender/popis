// SPDX-License-Identifier: MIT
// Title: Segment tree beats
// Description: Range chmin, chmax and add with range sum, min and max.
// Usage:
//   SegtreeBeats seg(a);       // a: vector<long long>
//   seg.chmin(l, r, x); seg.chmax(l, r, x); seg.add(l, r, x);   // on [l, r)
//   seg.sum(l, r); seg.min(l, r); seg.max(l, r);                // empty: 0, LLONG_MAX, LLONG_MIN
//   Values and x strictly between LLONG_MIN and LLONG_MAX; sums must fit in long long.
struct SegtreeBeats {
    struct Node {
        // mx2 / mn2: strict second maximum / minimum; cmx / cmn: how many equal mx / mn
        long long sum = 0, mx = LLONG_MIN, mx2 = LLONG_MIN, mn = LLONG_MAX, mn2 = LLONG_MAX, lz = 0;
        int cmx = 0, cmn = 0;
    };
    int n;
    vector<Node> t;
    SegtreeBeats(const vector<long long> &a) : n(a.size()), t(4 * std::max(n, 1)) {
        if (n) build(a, 1, 0, n);
    }
    void chmin(int l, int r, long long x) { update(0, l, r, x, 1, 0, n); }
    void chmax(int l, int r, long long x) { update(1, l, r, x, 1, 0, n); }
    void add(int l, int r, long long x) { update(2, l, r, x, 1, 0, n); }
    long long sum(int l, int r) { return query(0, l, r, 1, 0, n); }
    long long min(int l, int r) { return query(1, l, r, 1, 0, n); }
    long long max(int l, int r) { return query(2, l, r, 1, 0, n); }

    void build(const vector<long long> &a, int p, int l, int r) {
        if (r - l == 1) {
            t[p].sum = t[p].mx = t[p].mn = a[l];
            t[p].cmx = t[p].cmn = 1;
            return;
        }
        int m = (l + r) / 2;
        build(a, 2 * p, l, m), build(a, 2 * p + 1, m, r);
        pull(p);
    }
    void pull(int p) {
        const Node &a = t[2 * p], &b = t[2 * p + 1];
        Node &v = t[p];
        v.sum = a.sum + b.sum;
        v.mx = std::max(a.mx, b.mx);
        v.mx2 = std::max(a.mx == v.mx ? a.mx2 : a.mx, b.mx == v.mx ? b.mx2 : b.mx);
        v.cmx = (a.mx == v.mx ? a.cmx : 0) + (b.mx == v.mx ? b.cmx : 0);
        v.mn = std::min(a.mn, b.mn);
        v.mn2 = std::min(a.mn == v.mn ? a.mn2 : a.mn, b.mn == v.mn ? b.mn2 : b.mn);
        v.cmn = (a.mn == v.mn ? a.cmn : 0) + (b.mn == v.mn ? b.cmn : 0);
    }
    // __int128: before a clamp, the sum may pass through values outside long long
    void shift(int p, int len, long long x) {
        Node &v = t[p];
        v.sum += (__int128)x * len, v.mx += x, v.mn += x, v.lz += x;
        if (v.mx2 != LLONG_MIN) v.mx2 += x;
        if (v.mn2 != LLONG_MAX) v.mn2 += x;
    }
    void lower(int p, long long x) {  // needs mx2 < x < mx
        Node &v = t[p];
        v.sum += (__int128)(x - v.mx) * v.cmx;
        if (v.mn == v.mx) v.mn = x;
        else if (v.mn2 == v.mx) v.mn2 = x;
        v.mx = x;
    }
    void raise(int p, long long x) {  // needs mn < x < mn2
        Node &v = t[p];
        v.sum += (__int128)(x - v.mn) * v.cmn;
        if (v.mx == v.mn) v.mx = x;
        else if (v.mx2 == v.mn) v.mx2 = x;
        v.mn = x;
    }
    void push(int p, int l, int m, int r) {
        for (int c : {2 * p, 2 * p + 1}) {
            shift(c, c == 2 * p ? m - l : r - m, t[p].lz);
            if (t[c].mx > t[p].mx) lower(c, t[p].mx);
            if (t[c].mn < t[p].mn) raise(c, t[p].mn);
        }
        t[p].lz = 0;
    }
    void update(int op, int l, int r, long long x, int p, int a, int b) {
        // break condition: outside, or the node already satisfies the bound
        if (r <= a || b <= l || (op == 0 && t[p].mx <= x) || (op == 1 && t[p].mn >= x)) return;
        // tag condition: only the maximum (or minimum) of the node changes
        if (l <= a && b <= r) {
            if (op == 2) return shift(p, b - a, x);
            if (op == 0 && t[p].mx2 < x) return lower(p, x);
            if (op == 1 && t[p].mn2 > x) return raise(p, x);
        }
        int m = (a + b) / 2;
        push(p, a, m, b);
        update(op, l, r, x, 2 * p, a, m), update(op, l, r, x, 2 * p + 1, m, b);
        pull(p);
    }
    long long query(int kind, int l, int r, int p, int a, int b) {
        if (r <= a || b <= l) return kind == 0 ? 0 : kind == 1 ? LLONG_MAX : LLONG_MIN;
        if (l <= a && b <= r) return kind == 0 ? t[p].sum : kind == 1 ? t[p].mn : t[p].mx;
        int m = (a + b) / 2;
        push(p, a, m, b);
        long long x = query(kind, l, r, 2 * p, a, m), y = query(kind, l, r, 2 * p + 1, m, b);
        return kind == 0 ? x + y : kind == 1 ? std::min(x, y) : std::max(x, y);
    }
};
