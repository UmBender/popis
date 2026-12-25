// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    P a{0, 0}, b{4, 0};
    cout << fixed << setprecision(2);
    cout << lineDistance(a, b, P{7, 4}) << ' ' << segmentDistance(a, b, P{7, 4}) << '\n';
    cout << segmentsDistance(a, b, P{2, 3}, P{2, 1}) << ' ' << segmentsDistance(a, b, P{1, -1}, P{3, 1}) << '\n';
    cout << sideOf(a, b, P{9, -2}, 1e-9) << ' ' << sideOf(a, b, P{9, -2}, 2.5) << '\n';
}
