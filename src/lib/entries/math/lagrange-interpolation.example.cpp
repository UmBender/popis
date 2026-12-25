// SPDX-License-Identifier: MIT
int main() {
    using Mint = ModInt<1000000007>;
    vector<Mint> xs = {1, 3, 4}, ys = {2, 10, 17};  // x^2 + 1
    cout << interpolateAt(xs, ys, Mint(10)) << '\n';
    // 1^2 + 2^2 + ... + n^2 has degree 3 in n: the values at n = 0..3 are enough
    vector<Mint> sums = {0, 1, 5, 14};
    cout << interpolateAt(sums, Mint(1000000)) << '\n';
}
