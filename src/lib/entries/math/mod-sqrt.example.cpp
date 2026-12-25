// SPDX-License-Identifier: MIT
int main() {
    cout << modSqrt(2, 7) << ' ' << modSqrt(3, 7) << '\n';
    cout << modSqrt(-1, 13) << '\n';
    long long x = modSqrt(2, 998244353);
    cout << x << ' ' << x * x % 998244353 << '\n';
}
