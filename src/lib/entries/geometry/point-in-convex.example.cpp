// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> hexagon{{2, 0}, {4, 0}, {6, 2}, {4, 4}, {2, 4}, {0, 2}};
    for (P p : {P{3, 2}, P{5, 1}, P{6, 4}})
        cout << p << ": " << pointInConvex(hexagon, p) << '\n';
}
