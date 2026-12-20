// SPDX-License-Identifier: MIT
int main() {
    Sieve sv(100);
    cout << sv.primes.size() << " primos, o maior é " << sv.primes.back() << '\n';
    for (int p : sv.factor(84)) cout << p << ' ';
    cout << '\n';
}
