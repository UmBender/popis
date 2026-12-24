#include "test.h"
#include "math/discrete-log.cpp"
using ll = long long;

ll power(ll a, ll e, ll m) {
    ll r = 1 % m;
    for (a %= m; e; e >>= 1, a = a * a % m)
        if (e & 1) r = r * a % m;
    return r;
}

int main() {
    // every a and b for m up to 60, against the direct powers
    for (ll m = 1; m <= 60; m++)
        for (ll a = 0; a < m; a++) {
            vector<ll> first(m, -1);
            ll v = 1 % m;
            for (ll x = 0; x <= 2 * m + 10; x++, v = v * a % m)
                if (first[v] < 0) first[v] = x;
            for (ll b = 0; b < m; b++) {
                CHECK_EQ(discreteLog(a, b, m), first[b]);
                CHECK_EQ(discreteLog(a - 3 * m, b + 5 * m, m), first[b]);  // reduced mod m
            }
        }
    // large m: a reachable b gives an answer that works and is not above the exponent used
    const vector<ll> mods = {2147483647, 2147483646, 1LL << 30, 1000000007, 2147483600};
    for (int it = 0; it < 500; it++) {
        ll m = it % 2 ? mods[test::rnd(0, (ll)mods.size() - 1)] : test::rnd(1LL << 29, (1LL << 31) - 1);
        ll a = it % 5 ? test::rnd(0, m - 1) : 2 * test::rnd(0, 50), e = test::rnd(0, it % 3 ? m - 1 : 40);
        ll b = power(a, e, m), x = discreteLog(a, b, m);
        CHECK(x >= 0 && x <= e);
        CHECK_EQ(power(a, x, m), b);
    }
    // small exponents against the direct powers, random large m
    for (int it = 0; it < 500; it++) {
        ll m = test::rnd(1000, (1LL << 31) - 1), a = test::rnd(0, m - 1), e = test::rnd(0, 200);
        ll b = power(a, e, m), want = 0;
        while (power(a, want, m) != b) want++;
        CHECK_EQ(discreteLog(a, b, m), want);
    }
    // 7 generates the group of 2^31 - 1: the last exponent is reachable
    CHECK_EQ(discreteLog(7, power(7, 2147483645, 2147483647), 2147483647), 2147483645LL);
    CHECK_EQ(discreteLog(4, 3, 2147483647), -1LL);  // 3 is not a square mod 2^31 - 1
}
