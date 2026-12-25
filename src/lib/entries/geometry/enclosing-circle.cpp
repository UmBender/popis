// SPDX-License-Identifier: MIT
// Title: Smallest enclosing circle
// Description: Smallest circle containing all points (Welzl, incremental, shuffled with a fixed seed).
// Usage:
//   auto [o, r] = enclosingCircle(ps);   // no points: r = -1 and o is meaningless
//   points within 1e-9 * (1 + r) of the border count as inside
//   integer T: |coordinates| <= 1e9
// Complexity: O(n) expected time, O(n) memory.
// Requires: geometry/point, geometry/circumcircle
template <class T> pair<Point<double>, double> enclosingCircle(const vector<Point<T>> &ps) {
    using P = Point<double>;
    vector<P> q;
    P base = ps.empty() ? P{} : P(ps[0]);  // work near the origin: less rounding
    for (auto p : ps) q.push_back(P(p) - base);
    shuffle(q.begin(), q.end(), mt19937(712367));
    P o;
    double r = -1;
    auto outside = [&](P p) { return (p - o).dist() > r + 1e-9 * (1 + r); };
    for (size_t i = 0; i < q.size(); i++) {
        if (!outside(q[i])) continue;
        o = q[i], r = 0;  // q[i] is on the border of the circle of q[0..i]
        for (size_t j = 0; j < i; j++) {
            if (!outside(q[j])) continue;
            o = (q[i] + q[j]) / 2, r = (q[i] - q[j]).dist() / 2;  // and so is q[j]
            for (size_t k = 0; k < j; k++) {
                // collinear only by rounding: then there is no circle to build
                if (!outside(q[k]) || q[i].cross(q[j], q[k]) == 0) continue;
                o = circumcenter(q[i], q[j], q[k]), r = circumradius(q[i], q[j], q[k]);
            }
        }
    }
    return {o + base, r};
}
