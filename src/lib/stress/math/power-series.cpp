#include "test.h"
#include "math/ntt.cpp"
#include "math/power-series.cpp"
using ll = long long;
using Series = vector<ll>;
const ll M = 998244353;

Series times(const Series& a, const Series& b, int n) {
    Series c(n);
    for (int i = 0; i < n && i < (int)a.size(); i++)
        for (int j = 0; i + j < n && j < (int)b.size(); j++) c[i + j] = (c[i + j] + a[i] * b[j]) % M;
    return c;
}

ll inverse(ll x) {
    ll r = 1;
    for (ll e = M - 2; e; e >>= 1, x = x * x % M)
        if (e & 1) r = r * x % M;
    return r;
}

// brute force: the O(n^2) recurrences, coefficient by coefficient
Series slowInv(const Series& a, int n) {
    Series r(n);
    for (int i = 0; i < n; i++) {
        ll s = i == 0;
        for (int j = 1; j <= i && j < (int)a.size(); j++) s = (s - a[j] * r[i - j]) % M;
        r[i] = (s + M) % M * inverse(a[0]) % M;
    }
    return r;
}

Series slowLog(const Series& a, int n) {  // i a[i] = sum j l[j] a[i-j]
    Series l(n);
    for (int i = 1; i < n; i++) {
        ll s = i < (int)a.size() ? i * a[i] % M : 0;
        for (int j = 1; j < i; j++)
            if (i - j < (int)a.size()) s = (s - j * l[j] % M * a[i - j]) % M;
        l[i] = (s + M) % M * inverse(i) % M;
    }
    return l;
}

Series slowExp(const Series& a, int n) {  // i e[i] = sum j a[j] e[i-j]
    Series e(n);
    if (n) e[0] = 1;
    for (int i = 1; i < n; i++) {
        ll s = 0;
        for (int j = 1; j <= i && j < (int)a.size(); j++) s = (s + j * a[j] % M * e[i - j]) % M;
        e[i] = s * inverse(i) % M;
    }
    return e;
}

int main() {
    CHECK(seriesInv({5}, 0).empty());
    CHECK(seriesLog({1}, 0).empty());
    CHECK(seriesExp({0}, 0).empty());
    CHECK(seriesPow({1, 2}, 3, 0).empty());
    CHECK(seriesPow({}, 0, 3) == (Series{1, 0, 0}));
    CHECK(seriesPow({0, 0}, 5, 3) == Series(3));
    CHECK(seriesPow({0, 0, 1}, 1000000000000000000LL, 8) == Series(8));
    for (int it = 0; it < 600; it++) {
        int n = (int)test::rnd(1, 40), size = (int)test::rnd(1, 45);
        Series a(size);
        for (auto& x : a) x = test::rnd(0, 3) ? test::rnd(0, M - 1) : 0;
        a[0] = test::rnd(1, M - 1);
        CHECK(seriesInv(a, n) == slowInv(a, n));
        a[0] = 1;
        Series l = seriesLog(a, n);
        CHECK(l == slowLog(a, n));
        Series back = a;
        back.resize(n);
        CHECK(seriesExp(l, n) == back);
        a[0] = 0;
        CHECK(seriesExp(a, n) == slowExp(a, n));
        // power: repeated product for small k, with leading zeros
        for (int z = (int)test::rnd(0, 3), i = 0; i < size; i++) a[i] = i < z ? 0 : test::rnd(0, M - 1);
        int k = (int)test::rnd(0, 9);
        Series p(n);
        p[0] = 1;
        for (int i = 0; i < k; i++) p = times(p, a, n);
        CHECK(seriesPow(a, k, n) == p);
        // huge k: a^(k1 + k2) = a^k1 a^k2
        ll k1 = test::rnd(0, 500000000000000000LL), k2 = test::rnd(0, 500000000000000000LL);
        if (test::rnd(0, 1)) a[0] = test::rnd(1, M - 1);
        CHECK(seriesPow(a, k1 + k2, n) == times(seriesPow(a, k1, n), seriesPow(a, k2, n), n));
    }
}
