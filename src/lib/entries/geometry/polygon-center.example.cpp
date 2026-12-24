// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    // an L shape: the centroid is not the mean of the vertices
    vector<P> poly{{0, 0}, {4, 0}, {4, 1}, {1, 1}, {1, 4}, {0, 4}};
    cout << fixed << setprecision(4) << polygonCentroid(poly) << '\n';
    reverse(poly.begin(), poly.end());
    cout << polygonCentroid(poly) << '\n';
}
