// SPDX-License-Identifier: MIT
// Title: k-d tree
// Description: Static 2D k-d tree with bounding boxes; nearest point of a set to any query point.
// Usage:
//   KdTree<long long> tree(ps);
//   auto [i, d2] = tree.nearest(p);       // index in ps and squared distance
//   auto [j, e2] = tree.nearest(ps[i], i);  // nearest other point: index i is not counted
//   integer coordinates (points and queries) with |x|, |y| <= 1e9;  nothing to count: {-1, LLONG_MAX}
// Complexity: build O(n log n); query O(log n) expected on random points, O(n) worst case.
// Requires: geometry/point
template <class T> struct KdTree {
    static_assert(is_integral_v<T>);
    struct Node {
        Point<T> p;
        int id;
        T x0, x1, y0, y1;  // bounding box of the subtree
    };
    vector<Node> t;  // the root of the range [l, r) is its middle element

    KdTree(const vector<Point<T>> &ps) : t(ps.size()) {
        for (int i = 0; i < (int)ps.size(); i++) t[i].p = ps[i], t[i].id = i;
        build(0, (int)t.size());
    }

    void build(int l, int r) {
        if (l >= r) return;
        T x0 = t[l].p.x, x1 = x0, y0 = t[l].p.y, y1 = y0;
        for (int i = l + 1; i < r; i++) {
            x0 = min(x0, t[i].p.x), x1 = max(x1, t[i].p.x);
            y0 = min(y0, t[i].p.y), y1 = max(y1, t[i].p.y);
        }
        int m = (l + r) / 2;
        bool byX = (long long)x1 - x0 >= (long long)y1 - y0;  // cut the wider side
        nth_element(t.begin() + l, t.begin() + m, t.begin() + r, [&](const Node &a, const Node &b) {
            return byX ? a.p.x < b.p.x : a.p.y < b.p.y;
        });
        t[m].x0 = x0, t[m].x1 = x1, t[m].y0 = y0, t[m].y1 = y1;
        build(l, m);
        build(m + 1, r);
    }

    // squared distance from p to the box of [l, r)
    long long gap(int l, int r, Point<T> p) const {
        if (l >= r) return LLONG_MAX;
        const Node &v = t[(l + r) / 2];
        long long dx = max({(long long)v.x0 - p.x, (long long)p.x - v.x1, 0LL});
        long long dy = max({(long long)v.y0 - p.y, (long long)p.y - v.y1, 0LL});
        return dx * dx + dy * dy;
    }

    void search(int l, int r, Point<T> p, int skip, pair<int, long long> &best) const {
        if (gap(l, r, p) >= best.second) return;  // also stops at empty ranges
        int m = (l + r) / 2;
        const Node &v = t[m];
        long long dx = (long long)v.p.x - p.x, dy = (long long)v.p.y - p.y;
        if (v.id != skip && dx * dx + dy * dy < best.second) best = {v.id, dx * dx + dy * dy};
        if (gap(l, m, p) < gap(m + 1, r, p)) {
            search(l, m, p, skip, best);
            search(m + 1, r, p, skip, best);
        } else {
            search(m + 1, r, p, skip, best);
            search(l, m, p, skip, best);
        }
    }

    pair<int, long long> nearest(Point<T> p, int skip = -1) const {
        pair<int, long long> best{-1, LLONG_MAX};
        search(0, (int)t.size(), p, skip, best);
        return best;
    }
};
