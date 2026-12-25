// SPDX-License-Identifier: MIT
// Title: Continued fractions
// Description: closest fraction p/q to x >= 0 with p <= n and q <= n, by continued fraction terms.
// Usage:
//   bestApproximation(3.14159265358979L, 100)   // (22, 7)
//   bestApproximation(0.75L, 1000)              // (3, 4)
//   x >= 0, n >= 1.
// Complexity: O(log n).
pair<long long, long long> bestApproximation(long double x, long long n) {
    long long p0 = 0, q0 = 1, p1 = 1, q1 = 0;  // the last two convergents
    long double y = x;
    while (true) {
        // largest term that keeps numerator and denominator within n
        long long lim = (q1 ? (n - q0) / q1 : n);
        if (p1) lim = min(lim, (n - p0) / p1);
        long double a = floorl(y);
        bool cut = a > lim;
        long long t = cut ? lim : (long long)a;
        long long p = t * p1 + p0, q = t * q1 + q0;
        if (cut) {  // semiconvergent or the previous convergent, whichever is closer
            auto err = [x](long long u, long long v) { return fabsl(x - (long double)u / v); };
            if (!q1 || err(p, q) < err(p1, q1)) return {p, q};
            return {p1, q1};
        }
        p0 = p1, q0 = q1, p1 = p, q1 = q;
        if (y == a) return {p1, q1};
        y = 1 / (y - a);
    }
}
