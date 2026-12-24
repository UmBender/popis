// SPDX-License-Identifier: MIT
int main() {
    // heights: 1 is 5 above 0, 2 is 3 below 1
    PotentialDsu<> dsu(4);
    dsu.unite(0, 1, 5);
    dsu.unite(1, 2, -3);
    cout << *dsu.diff(0, 2) << ' ' << dsu.unite(0, 2, 7) << ' ' << dsu.diff(0, 3).has_value() << '\n';
    // parity: every edge joins opposite colours, so an odd cycle is refused
    PotentialDsu<true> colour(3);
    bool a = colour.unite(0, 1, 1), b = colour.unite(1, 2, 1), c = colour.unite(2, 0, 1);
    cout << a << b << c << ' ' << *colour.diff(0, 2) << '\n';
}
