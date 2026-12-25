// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    P center{0, 0};
    vector<pair<P, P>> lines{
        {P{-9, 3}, P{9, 3}},  // secant
        {P{9, 3}, P{-9, 3}},  // the same line, the other way
        {P{5, 1}, P{5, 2}},   // tangent, beyond the two given points
        {P{6, 0}, P{6, 1}},   // misses
    };
    cout << fixed << setprecision(3);
    for (auto [a, b] : lines) {
        auto ps = circleLine(center, 5, a, b);
        cout << ps.size();
        for (auto p : ps) cout << " (" << p << ')';
        cout << '\n';
    }
}
