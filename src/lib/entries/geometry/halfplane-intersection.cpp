// SPDX-License-Identifier: MIT
// Title: Half-plane intersection
// Description: The convex polygon left of every directed line, clipped to a bounding box.
// Usage:
//   vector<Point<double>> poly = halfplaneIntersection(hs, b);
//   hs: vector<pair<Point<T>, Point<T>>>, each the directed line first -> second (distinct
//   points), keeping the points on its left; b: the box is [-b, b]^2
//   result: counterclockwise, no repeated or collinear vertices; empty if the area is zero
// Complexity: O(n log n).
// Requires: geometry/point
template <class T>
vector<Point<double>> halfplaneIntersection(const vector<pair<Point<T>, Point<T>>> &hs, double b) {
    using P = Point<long double>;
    struct Line {
        P p, d;  // a point and the direction; the half-plane is on the left
        bool left(P q) const { return d.cross(q - p) > 1e-9L * d.dist(); }
        P meet(const Line &o) const { return p + d * ((o.p - p).cross(o.d) / d.cross(o.d)); }
        int half() const { return d.y < 0 || (d.y == 0 && d.x < 0); }
    };
    vector<Line> ls;
    for (auto &[p, q] : hs) ls.push_back({P(p), P(q) - P(p)});
    P box[4] = {{-b, -b}, {b, -b}, {b, b}, {-b, b}};
    for (int i = 0; i < 4; i++) ls.push_back({box[i], box[(i + 1) % 4] - box[i]});
    // by angle; among lines with the same direction, the tightest comes first
    sort(ls.begin(), ls.end(), [](const Line &u, const Line &v) {
        if (u.half() != v.half()) return u.half() < v.half();
        long double c = u.d.cross(v.d);
        return c != 0 ? c > 0 : v.d.cross(u.p - v.p) > 0;
    });
    auto same = [](const Line &u, const Line &v) {
        return u.half() == v.half() && u.d.cross(v.d) == 0;
    };
    ls.erase(unique(ls.begin(), ls.end(), same), ls.end());
    deque<Line> q;
    for (const Line &h : ls) {
        // drop the lines whose corner h cuts off, from both ends
        while (q.size() > 1 && !h.left(q.back().meet(q[q.size() - 2]))) q.pop_back();
        while (q.size() > 1 && !h.left(q[0].meet(q[1]))) q.pop_front();
        // consecutive directions differ by less than 180 degrees unless nothing is left
        if (!q.empty() && q.back().d.cross(h.d) == 0) return {};
        q.push_back(h);
    }
    while (q.size() > 2 && !q[0].left(q.back().meet(q[q.size() - 2]))) q.pop_back();
    while (q.size() > 2 && !q.back().left(q[0].meet(q[1]))) q.pop_front();
    if (q.size() < 3 || q.back().d.cross(q[0].d) == 0) return {};
    vector<Point<double>> res;
    for (size_t i = 0; i < q.size(); i++) {
        Point<double> v(q[i].meet(q[(i + 1) % q.size()]));
        if (res.empty() || (v - res.back()).dist() > 1e-7L) res.push_back(v);
    }
    while (res.size() > 1 && (res[0] - res.back()).dist() <= 1e-7L) res.pop_back();
    double twice = 0;
    for (size_t i = 1; i + 1 < res.size(); i++) twice += res[0].cross(res[i], res[i + 1]);
    if (twice <= 1e-9) return {};
    return res;
}
