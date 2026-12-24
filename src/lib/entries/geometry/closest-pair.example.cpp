// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> ps{{0, 0}, {2, 6}, {5, 1}, {6, 3}, {9, 0}};
    auto [d2, i, j] = closestPair(ps);
    cout << d2 << ' ' << i << ' ' << j << '\n';
    ps.push_back(ps[4]);  // a repeated point
    auto [zero, a, b] = closestPair(ps);
    cout << zero << ' ' << a << ' ' << b << '\n';
}
