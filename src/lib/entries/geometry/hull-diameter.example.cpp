// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> hull{{0, 0}, {4, 0}, {6, 3}, {3, 5}, {0, 3}};  // counterclockwise
    auto [d2, i, j] = hullDiameter(hull);
    cout << d2 << ' ' << i << ' ' << j << '\n';
}
