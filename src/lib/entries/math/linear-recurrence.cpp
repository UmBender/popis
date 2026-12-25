// SPDX-License-Identifier: MIT
// Title: K-th term of a linear recurrence
// Description: Term k of s[i] = sum c[j] * s[i-1-j] (Kitamasa), modulo a prime.
// Usage:
//   using Mint = ModInt<998244353>;
//   linearRecurrence(s, c, k);   // s holds at least c.size() first terms; 0 <= k <= 1e18
//   linearRecurrence(s, berlekampMassey(s), k);   // same convention for c
// Complexity: O(n^2 log k) time, O(n) memory, n = c.size().
template <class Mint> Mint linearRecurrence(const vector<Mint>& s, const vector<Mint>& c, long long k) {
    int n = (int)c.size();
    if (!n) return 0;
    // r is x^e modulo x^n - c[0] x^(n-1) - ... - c[n-1], so term e is sum r[i] * s[i]
    vector<Mint> r(n), sq(2 * n - 1);
    r[0] = 1;
    auto reduce = [&](int d) {  // replaces the x^d of sq, d >= n, by lower powers
        for (int j = 0; j < n; j++) sq[d - 1 - j] += sq[d] * c[j];
    };
    for (int bit = (int)bit_width((unsigned long long)k) - 1; bit >= 0; bit--) {
        sq.assign(2 * n, 0);
        int odd = k >> bit & 1;  // e becomes 2 e + odd
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) sq[i + j + odd] += r[i] * r[j];
        for (int d = 2 * n - 1; d >= n; d--) reduce(d);
        copy(sq.begin(), sq.begin() + n, r.begin());
    }
    Mint res = 0;
    for (int i = 0; i < n; i++) res += r[i] * s[i];
    return res;
}
