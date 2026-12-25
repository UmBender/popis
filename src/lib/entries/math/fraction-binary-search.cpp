// SPDX-License-Identifier: MIT
// Title: Binary search over fractions
// Description: smallest p/q in [0, 1] with q <= n where a monotone predicate holds, walking the
//   Stern-Brocot tree with exponential jumps; (1, 0) if not even 1/1 holds.
// Usage:
//   auto pred = [](long long p, long long q) { return 7 * p >= 2 * q; };
//   fractionBinarySearch(pred, 10)   // (2, 7): smallest p/q >= 2/7 with q <= 10
//   pred(p, q) is false before the threshold and true from it on; 1 <= n <= 1e18.
// Complexity: O(log n) calls to pred.
template <class F>
pair<long long, long long> fractionBinarySearch(F pred, long long n) {
    if (pred(0LL, 1LL)) return {0, 1};
    if (!pred(1LL, 1LL)) return {1, 0};
    long long a = 0, b = 1, c = 1, d = 1;  // a/b false, c/d true, neighbors: b*c - a*d = 1
    // moves (p, q) by the most steps of (dp, dq) that keep q <= n and pred equal to side
    auto jump = [&](long long &p, long long &q, long long dp, long long dq, bool side) {
        long long most = (n - q) / dq, k = 0, s = 1;
        auto fits = [&](long long t) {
            return t <= most - k && pred(p + (k + t) * dp, q + (k + t) * dq) == side;
        };
        while (fits(s)) k += s, s *= 2;
        for (s /= 2; s; s /= 2)
            if (fits(s)) k += s;
        p += k * dp, q += k * dq;
    };
    while (b <= n - d) {
        jump(a, b, c, d, false);
        jump(c, d, a, b, true);
    }
    return {c, d};
}
