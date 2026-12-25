// SPDX-License-Identifier: MIT
int main() {
    unsigned long long m;
    istringstream("998244353") >> m;  // only known at run time
    FastMod f(m);
    unsigned long long x = 1;
    for (int i = 0; i < 1000000; i++) x = f.reduce(x * 3);
    cout << x << '\n';
    cout << f.reduce(~0ULL) << ' ' << FastMod(1).reduce(12345) << '\n';
}
