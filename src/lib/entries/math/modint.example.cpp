// SPDX-License-Identifier: MIT
int main() {
    using Mint = ModInt<7>;
    Mint a = 5, b = -3;
    cout << a + b << ' ' << a - b << ' ' << a * b << ' ' << a / b << '\n';
    cout << Mint(2).pow(10) << ' ' << a.inv() << '\n';
}
