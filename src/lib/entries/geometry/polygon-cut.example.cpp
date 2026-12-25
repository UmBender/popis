// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> square{{0, 0}, {4, 0}, {4, 4}, {0, 4}};
    // upwards along x = 1: the left side is x <= 1
    for (auto p : polygonCut(square, P{1, 0}, P{1, 1})) cout << '(' << p << ") ";
    cout << '\n';
    // the same line downwards keeps the other side
    for (auto p : polygonCut(square, P{1, 1}, P{1, 0})) cout << '(' << p << ") ";
    cout << '\n';
}
