// SPDX-License-Identifier: MIT
int main() {
    TotientMobiusSums s(10000);
    long long n = 1000000;
    cout << (long long)s.phi(n) << ' ' << s.mobius(n) << '\n';
    cout << (long long)(2 * s.phi(n) - 1) << '\n';  // ordered coprime pairs in [1, n]
}
