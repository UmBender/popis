// SPDX-License-Identifier: MIT
int main() {
    for (long long p : segmentedSieve(1000000000000LL - 100, 1000000000000LL)) cout << p << ' ';
    cout << '\n';
    auto primes = primesUpTo(1000000);
    cout << primes.size() << ' ' << primes.back() << '\n';
}
