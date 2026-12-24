// SPDX-License-Identifier: MIT
// Title: Line container
// Description: Upper hull of lines y = k x + m: max at integer x, lines and queries in any order.
// Usage:
//   LineContainer lc;
//   lc.add(k, m);     // the line y = k x + m
//   lc.query(x)       // max of k x + m over the lines added; calling it with none is undefined
//   Minimum: add(-k, -m) and negate the answer. k x + m must fit in long long.
// Complexity: O(log n) amortized per add, O(log n) per query.
// Verify: https://judge.yosupo.jp/problem/line_add_get_min
struct LineContainer {
    struct Line {
        long long k, m;
        mutable long long last;  // greatest x where this line is the one to use
        bool operator<(const Line &o) const { return k < o.k; }
        bool operator<(long long x) const { return last < x; }
    };
    set<Line, less<>> hull;  // by slope, so `last` grows along it
    // greatest x where a is at least b, for a.k < b.k
    static long long cross(const Line &a, const Line &b) {
        __int128 num = (__int128)a.m - b.m, den = (__int128)b.k - a.k;
        __int128 q = num / den - (num % den < 0);
        return (long long)clamp<__int128>(q, LLONG_MIN, LLONG_MAX);
    }
    void add(long long k, long long m) {
        auto after = hull.lower_bound(Line{k, 0, 0});
        if (after != hull.end() && after->k == k) {
            if (after->m >= m) return;
            after = hull.erase(after);
        }
        auto it = hull.insert(after, Line{k, m, LLONG_MAX});
        if (it != hull.begin() && after != hull.end() && cross(*prev(it), *it) >= cross(*it, *after)) {
            hull.erase(it);
            return;
        }
        while (after != hull.end() && cross(*it, *after) >= after->last) after = hull.erase(after);
        if (after != hull.end()) it->last = cross(*it, *after);
        while (it != hull.begin()) {
            auto before = prev(it);
            long long x = cross(*before, *it);
            if (before != hull.begin() && prev(before)->last >= x) {
                hull.erase(before);
                continue;
            }
            before->last = x;
            break;
        }
    }
    long long query(long long x) const {
        auto it = hull.lower_bound(x);
        return it->k * x + it->m;
    }
};
