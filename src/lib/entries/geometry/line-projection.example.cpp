// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    P a{0, 0}, b{2, 2};
    for (P p : {P{2, 0}, P{5, 7}, P{3, 3}}) cout << project(a, b, p) << " | " << reflect(a, b, p) << '\n';
}
