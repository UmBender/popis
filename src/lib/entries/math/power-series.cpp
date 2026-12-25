// SPDX-License-Identifier: MIT
// Title: Power series (inverse, log, exp, power)
// Description: First n coefficients modulo 998244353, by Newton doubling over ntt.
// Usage:
//   seriesInv(a, n);      // 1 / a(x), a[0] != 0
//   seriesLog(a, n);      // log a(x), a[0] == 1
//   seriesExp(a, n);      // exp a(x), a[0] == 0
//   seriesPow(a, k, n);   // a(x)^k, any a, 0 <= k <= 1e18
// Complexity: O(n log n) time, O(n) memory.
vector<long long> seriesInv(const vector<long long>& a, int n) {
    const long long M = 998244353;
    vector<long long> r = {nttPow<M>((a[0] % M + M) % M, M - 2)};
    while ((int)r.size() < n) {
        int m = 2 * (int)r.size();
        vector<long long> f(a.begin(), a.begin() + min((int)a.size(), m));
        auto e = nttConv(f, r);  // r <- r (2 - a r) mod x^m
        e.resize(m);
        for (auto& x : e) x = (M - x) % M;
        e[0] = (e[0] + 2) % M;
        r = nttConv(r, e);
        r.resize(m);
    }
    r.resize(n);
    return r;
}

vector<long long> seriesLog(const vector<long long>& a, int n) {
    const long long M = 998244353;
    if (n <= 0) return {};
    vector<long long> d, inv(n, 1), res(n);
    for (int i = 1; i < min((int)a.size(), n); i++) d.push_back(a[i] % M * i % M);
    auto q = nttConv(d, seriesInv(a, n));  // (log a)' = a' / a
    q.resize(n);
    for (int i = 1; i < n; i++) {
        if (i > 1) inv[i] = (M - M / i) * inv[M % i] % M;
        res[i] = q[i - 1] * inv[i] % M;
    }
    return res;
}

vector<long long> seriesExp(const vector<long long>& a, int n) {
    const long long M = 998244353;
    vector<long long> r = {1};
    while ((int)r.size() < n) {
        int m = 2 * (int)r.size();
        auto e = seriesLog(r, m);  // r <- r (1 + a - log r) mod x^m
        for (int i = 0; i < m; i++) e[i] = ((i < (int)a.size() ? a[i] % M : 0) - e[i] + 2 * M) % M;
        e[0] = (e[0] + 1) % M;
        r = nttConv(r, e);
        r.resize(m);
    }
    r.resize(n);
    return r;
}

vector<long long> seriesPow(const vector<long long>& a, long long k, int n) {
    const long long M = 998244353;
    vector<long long> res(n);
    if (!n) return res;
    if (!k) {
        res[0] = 1;
        return res;
    }
    int z = 0, size = (int)a.size();
    while (z < size && a[z] % M == 0) z++;
    if (z == size || (z && k > (n - 1) / z)) return res;  // the lowest term is past x^(n-1)
    int shift = (int)(z * k), m = n - shift;
    // a = c x^z b with b[0] = 1, so a^k = c^k x^(zk) exp(k log b)
    long long c = (a[z] % M + M) % M, ic = nttPow<M>(c, M - 2), ck = nttPow<M>(c, k);
    vector<long long> b;
    for (int i = z; i < min(size, z + m); i++) b.push_back((a[i] % M + M) % M * ic % M);
    auto l = seriesLog(b, m);
    for (auto& x : l) x = x * (k % M) % M;
    auto e = seriesExp(l, m);
    for (int i = 0; i < m; i++) res[shift + i] = e[i] * ck % M;
    return res;
}
