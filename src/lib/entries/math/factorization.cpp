// SPDX-License-Identifier: MIT
// Title: Primality test
// Description: Deterministic Miller-Rabin for every 64-bit integer, plus 64-bit modular helpers.
// Usage:
//   isPrime(n)               // unsigned 64-bit n; 0 and 1 are not prime
//   mulMod64(a, b, m)        // a * b mod m without overflow (__int128), any m < 2^64
//   powMod64(b, e, m)        // b^e mod m
// Complexity: O(log n) multiplications (7 bases).
// Verify: https://judge.yosupo.jp/problem/primality_test
unsigned long long mulMod64(unsigned long long a, unsigned long long b, unsigned long long m) {
    return (unsigned long long)((unsigned __int128)a * b % m);
}

unsigned long long powMod64(unsigned long long b, unsigned long long e, unsigned long long m) {
    unsigned long long r = 1 % m;
    for (b %= m; e; e >>= 1, b = mulMod64(b, b, m))
        if (e & 1) r = mulMod64(r, b, m);
    return r;
}

bool isPrime(unsigned long long n) {
    if (n < 2) return false;
    for (unsigned long long p : {2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37})
        if (n % p == 0) return n == p;
    int s = __builtin_ctzll(n - 1);
    unsigned long long d = (n - 1) >> s;
    // these 7 bases are enough for every n < 2^64
    for (unsigned long long a : {2, 325, 9375, 28178, 450775, 9780504, 1795265022}) {
        unsigned long long x = powMod64(a, d, n);
        if (x == 0 || x == 1 || x == n - 1) continue;  // x == 0: n divides a, the base says nothing
        for (int i = 1; i < s && x != n - 1; i++) x = mulMod64(x, x, n);
        if (x != n - 1) return false;
    }
    return true;
}

// Title: Integer factorization
// Description: Prime factors of a 64-bit integer (Pollard rho + Miller-Rabin), sorted, with multiplicity.
// Usage:
//   vector<unsigned long long> fs = factor(n);   // n >= 1: factor(12) = {2, 2, 3}, factor(1) = {}
//   pollardRho(n)                                // some nontrivial divisor of a composite n
// Complexity: about O(n^(1/4)) multiplications (expected).
// Verify: https://judge.yosupo.jp/problem/factorize
// Requires: math/primality
unsigned long long pollardRho(unsigned long long n) {
    if (n % 2 == 0) return 2;
    for (unsigned long long c = 1;; c++) {
        auto f = [&](unsigned long long v) { return (mulMod64(v, v, n) + c) % n; };
        unsigned long long x = 0, y = 0, prod = 1;
        for (int i = 1;; i++) {
            x = f(x), y = f(f(y));
            unsigned long long diff = x > y ? x - y : y - x, q = mulMod64(prod, diff, n);
            if (q == 0) {  // this step (or the batch) hit every factor at once: check both, else next c
                for (unsigned long long g : {gcd(diff, n), gcd(prod, n)})
                    if (g != 1 && g != n) return g;
                break;
            }
            prod = q;  // gcd once per 64 steps
            if (i % 64 == 0 && gcd(prod, n) != 1) return gcd(prod, n);
        }
    }
}

vector<unsigned long long> factor(unsigned long long n) {
    if (n == 1) return {};
    if (isPrime(n)) return {n};
    unsigned long long d = pollardRho(n);
    auto fs = factor(d), rest = factor(n / d);
    fs.insert(fs.end(), rest.begin(), rest.end());
    sort(fs.begin(), fs.end());
    return fs;
}
