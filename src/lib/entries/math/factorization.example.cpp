// SPDX-License-Identifier: MIT
int main() {
    for (unsigned long long n : {8051ULL, 600851475143ULL, 1000000007ULL}) {
        cout << n << (isPrime(n) ? " (primo):" : ":");
        for (auto p : factor(n)) cout << ' ' << p;
        cout << '\n';
    }
}
