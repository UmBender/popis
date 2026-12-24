// SPDX-License-Identifier: MIT
// Title: Dynamic segment tree beats
// Description: Segment tree beats on a domain [lo, hi) of up to 1e18 positions, all 0, nodes on demand.
// Usage:
//   DynamicSegtreeBeats seg(lo, hi);
//   seg.chmin(l, r, x); seg.chmax(l, r, x); seg.add(l, r, x);   // on [l, r) inside [lo, hi)
//   seg.sum(l, r); seg.min(l, r); seg.max(l, r);                // empty: 0, LLONG_MAX, LLONG_MIN
//   x strictly between LLONG_MIN and LLONG_MAX; value times length of any node must fit in long long.
struct DynamicSegtreeBeats {
    struct Node {
        long long sum, mx, mx2 = LLONG_MIN, mn, mn2 = LLONG_MAX, lz = 0, cmx, cmn;
        int kid = 0;  // children at kid and kid + 1; 0: the node is uniform
        Node(long long v, long long len) : sum(v * len), mx(v), mn(v), cmx(len), cmn(len) {}
    };
    long long lo, hi;
    vector<Node> t;
    DynamicSegtreeBeats(long long lo, long long hi) : lo(lo), hi(hi), t{Node(0, hi - lo)} {}
    void chmin(long long l, long long r, long long x) { update(0, l, r, x, 0, lo, hi); }
    void chmax(long long l, long long r, long long x) { update(1, l, r, x, 0, lo, hi); }
    void add(long long l, long long r, long long x) { update(2, l, r, x, 0, lo, hi); }
    long long sum(long long l, long long r) { return query(0, l, r, 0, lo, hi); }
    long long min(long long l, long long r) { return query(1, l, r, 0, lo, hi); }
    long long max(long long l, long long r) { return query(2, l, r, 0, lo, hi); }

    void pull(int p) {
        Node &v = t[p];
        const Node &a = t[v.kid], &b = t[v.kid + 1];
        v.sum = a.sum + b.sum;
        v.mx = std::max(a.mx, b.mx);
        v.mx2 = std::max(a.mx == v.mx ? a.mx2 : a.mx, b.mx == v.mx ? b.mx2 : b.mx);
        v.cmx = (a.mx == v.mx ? a.cmx : 0) + (b.mx == v.mx ? b.cmx : 0);
        v.mn = std::min(a.mn, b.mn);
        v.mn2 = std::min(a.mn == v.mn ? a.mn2 : a.mn, b.mn == v.mn ? b.mn2 : b.mn);
        v.cmn = (a.mn == v.mn ? a.cmn : 0) + (b.mn == v.mn ? b.cmn : 0);
    }
    // __int128: before a clamp, the sum may pass through values outside long long
    void shift(int p, long long len, long long x) {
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
    void push(int p, long long a, long long m, long long b) {
        if (!t[p].kid) {  // first visit: two uniform children with the node's value
            long long v = t[p].mx;
            int k = t.size();
            t.push_back(Node(v, m - a)), t.push_back(Node(v, b - m));
            t[p].kid = k, t[p].lz = 0;
            return;
        }
        int k = t[p].kid;
        for (int c : {k, k + 1}) {
            shift(c, c == k ? m - a : b - m, t[p].lz);
            if (t[c].mx > t[p].mx) lower(c, t[p].mx);
            if (t[c].mn < t[p].mn) raise(c, t[p].mn);
        }
        t[p].lz = 0;
    }
    void update(int op, long long l, long long r, long long x, int p, long long a, long long b) {
        if (l >= r || r <= a || b <= l || (op == 0 && t[p].mx <= x) || (op == 1 && t[p].mn >= x)) return;
        if (l <= a && b <= r) {
            if (op == 2) return shift(p, b - a, x);
            if (op == 0 && t[p].mx2 < x) return lower(p, x);
            if (op == 1 && t[p].mn2 > x) return raise(p, x);
        }
        long long m = a + (b - a) / 2;
        push(p, a, m, b);
        int k = t[p].kid;
        update(op, l, r, x, k, a, m), update(op, l, r, x, k + 1, m, b);
        pull(p);
    }
    long long query(int kind, long long l, long long r, int p, long long a, long long b) {
        if (l >= r || r <= a || b <= l) return kind == 0 ? 0 : kind == 1 ? LLONG_MAX : LLONG_MIN;
        // a uniform node answers any part of itself, so queries never create nodes
        if (!t[p].kid) return kind == 0 ? t[p].mx * (std::min(r, b) - std::max(l, a)) : t[p].mx;
        if (l <= a && b <= r) return kind == 0 ? t[p].sum : kind == 1 ? t[p].mn : t[p].mx;
        long long m = a + (b - a) / 2;
        push(p, a, m, b);
        int k = t[p].kid;
        long long x = query(kind, l, r, k, a, m), y = query(kind, l, r, k + 1, m, b);
        return kind == 0 ? x + y : kind == 1 ? std::min(x, y) : std::max(x, y);
    }
};
