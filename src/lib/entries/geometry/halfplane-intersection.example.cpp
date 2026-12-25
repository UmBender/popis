// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    // x >= 0, y >= 0 and x + y <= 4, inside the box [-10, 10]^2
    vector<pair<P, P>> hs{{{0, 1}, {0, 0}}, {{0, 0}, {1, 0}}, {{4, 0}, {0, 4}}};
    for (auto v : halfplaneIntersection(hs, 10)) cout << v << '\n';
}
