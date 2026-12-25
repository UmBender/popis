// SPDX-License-Identifier: MIT
// Title: Polygon union area
// Description: Area of the union of simple polygons, summing the uncovered parts of every edge.
// Usage:
//   double area = polygonUnionArea(ps);
//   ps: vector<vector<Point<T>>>, simple polygons with non-zero area, any orientation
//   no polygons: 0;  integer T: exact orientation tests (long long, |coordinates| <= 1e9)
// Complexity: O(n^2 log n) worst case for n vertices in total, O(n^2) with few crossings.
// Requires: geometry/point
template <class T> double polygonUnionArea(const vector<vector<Point<T>>> &ps) {
    using P = Point<T>;
    using D = Point<long double>;
    vector<vector<P>> qs = ps;
    for (auto &q : qs) {  // make every polygon counterclockwise
        long double twice = 0;
        for (size_t i = 1; i + 1 < q.size(); i++) twice += D(q[i] - q[0]).cross(D(q[i + 1] - q[0]));
        if (twice < 0) reverse(q.begin(), q.end());
    }
    long double total = 0;
    for (size_t i = 0; i < qs.size(); i++)
        for (size_t k = 0; k < qs[i].size(); k++) {
            P a = qs[i][k], b = qs[i][(k + 1) % qs[i].size()];
            D dir = D(b - a);
            auto param = [&](D x) { return (x - D(a)).dot(dir) / dir.dist2(); };
            // (t, +1 / -1): at t the right side of a -> b enters / leaves a polygon
            vector<pair<long double, int>> ev;
            for (size_t j = 0; j < qs.size(); j++)
                for (size_t l = 0; j != i && l < qs[j].size(); l++) {
                    P c = qs[j][l], d = qs[j][(l + 1) % qs[j].size()];
                    T sc = a.cross(b, c), sd = a.cross(b, d);
                    bool uc = sgn(sc) >= 0, ud = sgn(sd) >= 0;  // on the line counts as left
                    if (uc != ud) {
                        long double f = (long double)sc / ((long double)sc - (long double)sd);
                        ev.push_back({param(D(c) + D(d - c) * f), uc ? 1 : -1});
                    } else if (j < i && !sgn(sc) && !sgn(sd) && dir.dot(D(d - c)) > 0) {
                        // a shared edge in the same direction counts for the first polygon only
                        ev.push_back({param(D(c)), 1});
                        ev.push_back({param(D(d)), -1});
                    }
                }
            sort(ev.begin(), ev.end());
            long double open = 0, last = 0;
            int covered = 0;
            for (auto [t, delta] : ev) {
                long double now = clamp(t, 0.0L, 1.0L);
                if (covered == 0) open += now - last;
                last = now;
                covered += delta;
            }
            if (covered == 0) open += 1 - last;
            total += open * D(a - qs[0][0]).cross(D(b - qs[0][0]));
        }
    return double(total / 2);
}
