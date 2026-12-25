// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<array<P, 4>> cases{
        {P{0, 0}, P{2, 2}, P{0, 1}, P{1, 0}},  // one point, not integer
        {P{0, 0}, P{1, 1}, P{0, 1}, P{1, 2}},  // parallel
        {P{0, 0}, P{1, 1}, P{3, 3}, P{5, 5}},  // the same line
    };
    for (auto [a, b, c, d] : cases) {
        auto [code, p] = lineIntersection(a, b, c, d);
        cout << code;
        if (code == 1) cout << ' ' << p;
        cout << '\n';
    }
}
