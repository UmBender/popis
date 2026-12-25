// SPDX-License-Identifier: MIT
// Title: Modular square root
// Description: smallest x with x*x = a (mod p), p prime, by Tonelli-Shanks; -1 if there is none.
// Usage:
//   modSqrt(2, 7)                 // 3 (the other root is 7 - 3 = 4)
//   modSqrt(3, 7)                 // -1
//   p prime, p <= 2e9; a of any sign.
// Complexity: O(log^2 p).
long long modSqrt(long long a, long long p) {
    a = (a % p + p) % p;
    if (p == 2 || a == 0) return a;
    auto power = [p](long long b, long long e) {
        long long r = 1;
        for (; e; e >>= 1, b = b * b % p)
            if (e & 1) r = r * b % p;
        return r;
    };
    if (power(a, (p - 1) / 2) != 1) return -1;
    long long q = p - 1;
    int s = 0;
    while (q % 2 == 0) q /= 2, s++;
    long long z = 2;  // any non-residue
    while (power(z, (p - 1) / 2) != p - 1) z++;
    long long c = power(z, q), x = power(a, (q + 1) / 2), t = power(a, q);
    // invariant: x*x = a*t, and the order of t divides 2^(s-1)
    while (t != 1) {
        int order = 0;
        for (long long u = t; u != 1; u = u * u % p) order++;
        long long w = c;
        for (int j = 0; j < s - order - 1; j++) w = w * w % p;
        s = order, c = w * w % p, x = x * w % p, t = t * c % p;
    }
    return min(x, p - x);
}
