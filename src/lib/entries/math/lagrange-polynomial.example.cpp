// SPDX-License-Identifier: MIT
int main() {
    using Mint = ModInt<998244353>;
    for (Mint a : interpolate(vector<Mint>{0, 1, 2}, vector<Mint>{1, 6, 17})) cout << a << ' ';
    cout << '\n';
}
