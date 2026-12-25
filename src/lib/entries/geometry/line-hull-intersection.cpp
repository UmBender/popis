// SPDX-License-Identifier: MIT
// Title: Line and convex hull
// Description: Extreme vertex in a direction and the cuts of a line through a convex polygon.
// Usage:
//   LineHull<long long> h(hull);       // counterclockwise, strictly convex, n >= 3
//   int i = h.extreme(dir);            // a vertex of maximum dot with dir != 0
//   auto cuts = h.intersect(a, b);     // the line through a != b, not the segment
//   a cut {i, i} is vertex i; {i, (i + 1) % n} is the edge leaving i
//   outside: {};  touches vertex i only: {{i, i}};  contains an edge: that edge alone
//   crosses: two cuts, where it enters and where it leaves, going from a to b
// Complexity: O(n) to build, O(log n) per query.
// Requires: geometry/point
template <class T> struct LineHull {
    using P = Point<T>;
    vector<P> h, e;  // vertices and edges; e starts at the edge of smallest angle
    int n, s = 0;
    static bool before(P u, P v) {
        bool a = u.y < 0 || (u.y == 0 && u.x < 0), b = v.y < 0 || (v.y == 0 && v.x < 0);
        return a != b ? a < b : u.cross(v) > 0;
    }
    LineHull(const vector<P> &hull) : h(hull), n((int)hull.size()) {
        for (int i = 0; i < n; i++) e.push_back(h[(i + 1) % n] - h[i]);
        s = int(min_element(e.begin(), e.end(), before) - e.begin());
        rotate(e.begin(), e.begin() + s, e.end());
    }
    int extreme(Point<T> dir) const {
        // the farthest vertex leaves by the first edge turned at least 90 degrees from dir
        return int(s + (lower_bound(e.begin(), e.end(), dir.perp(), before) - e.begin())) % n;
    }
    vector<pair<int, int>> intersect(Point<T> a, Point<T> b) const {
        auto side = [&](int i) { return sgn(a.cross(b, h[i % n])); };
        P normal = (b - a).perp();  // points to the left of the line
        int hi = extreme(normal), lo = extreme(-normal);
        if (side(hi) < 0 || side(lo) > 0) return {};
        for (int v : {hi, lo}) {
            if (side(v) != 0) continue;
            if (side(v + 1) == 0) return {{v, (v + 1) % n}};
            if (side(v + n - 1) == 0) return {{(v + n - 1) % n, v}};
            return {{v, v}};
        }
        // on the chain from -> to the side changes once: find the first vertex past the line
        auto cut = [&](int from, int to, int sign) {
            int l = 0, r = (to - from + n) % n;
            while (r - l > 1) {
                int m = (l + r) / 2;
                (side(from + m) * sign >= 0 ? r : l) = m;
            }
            int v = (from + r) % n;
            return side(v) == 0 ? pair{v, v} : pair{(v + n - 1) % n, v};
        };
        return {cut(hi, lo, -1), cut(lo, hi, 1)};
    }
};
