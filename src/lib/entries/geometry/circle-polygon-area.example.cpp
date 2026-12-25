// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> square{{0, 0}, {4, 0}, {4, 4}, {0, 4}};
    cout << fixed << setprecision(4);
    // centre on a corner: a quarter of the disc
    cout << circlePolygonArea(P{0, 0}, 2, square) << '\n';
    // disc inside, then polygon inside
    cout << circlePolygonArea(P{2, 2}, 1, square) << '\n';
    cout << circlePolygonArea(P{2, 2}, 10, square) << '\n';
}
