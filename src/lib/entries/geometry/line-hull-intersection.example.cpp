// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    LineHull<long long> h(vector<P>{{0, 0}, {4, 0}, {4, 4}, {0, 4}});  // counterclockwise square
    cout << h.extreme({1, 1}) << '\n';
    for (auto [i, j] : h.intersect({-1, 2}, {5, 2})) cout << i << ' ' << j << '\n';
}
