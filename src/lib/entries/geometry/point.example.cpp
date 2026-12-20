// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    P a{0, 0}, b{4, 0}, c{4, 3};
    cout << a.cross(b, c) << ' ' << a.cross(c, b) << ' ' << a.cross(b, b * 2) << '\n';
    cout << (b - a).dot(c - b) << ' ' << (c - a).dist2() << ' ' << c + P{1, 1} << '\n';
}
