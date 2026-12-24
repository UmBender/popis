// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<array<P, 4>> cases{
        {P{0, 0}, P{4, 4}, P{0, 4}, P{4, 0}},  // crossing
        {P{0, 0}, P{4, 0}, P{2, 0}, P{2, 3}},  // touching
        {P{0, 0}, P{3, 0}, P{2, 0}, P{5, 0}},  // collinear, overlapping
        {P{0, 0}, P{1, 0}, P{2, 0}, P{3, 0}},  // collinear, apart
    };
    for (auto [a, b, c, d] : cases) {
        cout << segmentsIntersect(a, b, c, d) << ':';
        for (auto p : segmentIntersection(a, b, c, d)) cout << " (" << p << ')';
        cout << '\n';
    }
}
