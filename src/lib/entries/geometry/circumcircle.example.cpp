// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<array<P, 3>> triangles{
        {P{0, 0}, P{4, 0}, P{0, 6}},  // right angle: the center is on the hypotenuse
        {P{0, 0}, P{4, 0}, P{2, 4}},  // acute: the center is inside
        {P{0, 0}, P{8, 0}, P{4, 2}},  // obtuse: the center is outside
    };
    cout << fixed << setprecision(3);
    for (auto [a, b, c] : triangles) {
        cout << circumcenter(a, b, c) << ' ' << circumradius(a, b, c) << '\n';
    }
}
