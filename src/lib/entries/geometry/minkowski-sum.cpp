// SPDX-License-Identifier: MIT
// Title: Minkowski sum
// Description: The sum {a + b} of two convex polygons, merging their edges by angle.
// Usage:
//   vector<Point<T>> s = minkowskiSum(a, b);
//   a, b: counterclockwise, strictly convex, any size, starting at any vertex;
//   1 vertex is a point and 2 are a segment; an empty operand gives an empty sum
//   result: counterclockwise from the smallest point (x, then y), no collinear vertices
//   integer T: exact (long long for |coordinates| <= 5e8)
// Complexity: O(n + m).
// Requires: geometry/point
template <class T> vector<Point<T>> minkowskiSum(const vector<Point<T>> &a, const vector<Point<T>> &b) {
    using P = Point<T>;
    if (a.empty() || b.empty()) return {};
    // edges from the smallest vertex: their angles then increase inside (-90, 270]
    auto edges = [](const vector<P> &v, P &start) {
        int n = (int)v.size(), s = int(min_element(v.begin(), v.end()) - v.begin());
        start = v[s];
        vector<P> e;
        for (int i = 0; i < n && n > 1; i++) e.push_back(v[(s + i + 1) % n] - v[(s + i) % n]);
        return e;
    };
    auto half = [](P d) { return d.x < 0 || (d.x == 0 && d.y < 0); };
    P sa, sb;
    vector<P> ea = edges(a, sa), eb = edges(b, sb), res{sa + sb};
    for (size_t i = 0, j = 0; i < ea.size() || j < eb.size();) {
        int turn;  // > 0: the edge of a comes first, < 0: of b, 0: parallel, take both
        if (i == ea.size()) turn = -1;
        else if (j == eb.size()) turn = 1;
        else if (half(ea[i]) != half(eb[j])) turn = half(ea[i]) ? -1 : 1;
        else turn = sgn(ea[i].cross(eb[j]));
        P step{};
        if (turn >= 0) step += ea[i++];
        if (turn <= 0) step += eb[j++];
        res.push_back(res.back() + step);
    }
    if (res.size() > 1) res.pop_back();  // back at the first vertex
    return res;
}
