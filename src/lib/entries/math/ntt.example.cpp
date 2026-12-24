// SPDX-License-Identifier: MIT
int main() {
    for (long long x : nttConv({1, 2, 3}, {4, 5})) cout << x << ' ';  // mod 998244353
    cout << '\n';
    for (long long x : convMod({1000000006, 2}, {1000000006, 3}, 1000000007)) cout << x << ' ';
    cout << '\n';
}
