// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    // an L shape, which is not convex
    vector<P> poly{{0, 0}, {4, 0}, {4, 2}, {2, 2}, {2, 4}, {0, 4}};
    for (P p : {P{1, 2}, P{3, 2}, P{3, 3}})
        cout << p << ": " << pointInPolygon(poly, p) << '\n';
}
