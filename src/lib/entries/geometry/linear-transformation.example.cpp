// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    // turn 90 degrees, double the size and move (0, 0) to (10, 10)
    P p0{0, 0}, p1{1, 0}, q0{10, 10}, q1{10, 12};
    for (P r : {P{1, 0}, P{0, 1}, P{3, 2}}) cout << linearTransformation(p0, p1, q0, q1, r) << '\n';
}
