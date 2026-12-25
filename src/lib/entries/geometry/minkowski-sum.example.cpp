// SPDX-License-Identifier: MIT
int main() {
    using P = Point<long long>;
    vector<P> triangle{{0, 0}, {2, 0}, {0, 2}}, square{{0, 0}, {1, 0}, {1, 1}, {0, 1}};
    for (auto v : minkowskiSum(triangle, square)) cout << v << '\n';
}
