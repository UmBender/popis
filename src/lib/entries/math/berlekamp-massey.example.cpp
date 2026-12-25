// SPDX-License-Identifier: MIT
int main() {
    using Mint = ModInt<998244353>;
    vector<Mint> fib = {0, 1, 1, 2, 3, 5, 8, 13};
    for (Mint c : berlekampMassey(fib)) cout << c << ' ';
    cout << '\n';
}
