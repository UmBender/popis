// SPDX-License-Identifier: MIT
// Title: K-th coefficient of P(x) / Q(x) (Bostan-Mori)
// Description: Halves k by multiplying by Q(-x): the new denominator has only even powers. Mod 998244353.
// Usage:
//   bostanMori(p, q, k);                  // coefficient of x^k in p / q, q[0] != 0, 0 <= k <= 1e18
//   bostanMori({0, 1}, {1, -1, -1}, k);   // Fibonacci
// Complexity: O(d log d log k) time, O(d) memory, d = size of p and q.
long long bostanMori(vector<long long> p, vector<long long> q, long long k) {
    const long long M = 998244353;
    for (; k; k >>= 1) {
        vector<long long> r = q;
        for (size_t i = 1; i < r.size(); i += 2) r[i] = -r[i];
        auto u = nttConv(p, r), v = nttConv(q, r);  // p / q = u / v, v(x) = w(x^2)
        p.clear();
        for (size_t i = k & 1; i < u.size(); i += 2) p.push_back(u[i]);
        for (size_t i = 0; i < q.size(); i++) q[i] = v[2 * i];
    }
    if (p.empty()) return 0;
    return (p[0] % M + M) % M * nttPow<M>((q[0] % M + M) % M, M - 2) % M;
}
