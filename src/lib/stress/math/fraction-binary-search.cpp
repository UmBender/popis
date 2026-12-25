#include "test.h"
#include "math/fraction-binary-search.cpp"
using ll = long long;

int main() {
    for (ll n = 1; n <= 60; n++) {
        vector<pair<ll, ll>> all;
        for (ll q = 1; q <= n; q++)
            for (ll p = 0; p <= q; p++)
                if (__gcd(p, q) == 1) all.push_back({p, q});
        sort(all.begin(), all.end(), [](auto x, auto y) { return x.first * y.second < y.first * x.second; });
        auto check = [&](ll u, ll v, bool strict) {
            auto pred = [&](ll p, ll q) { return strict ? p * v > u * q : p * v >= u * q; };
            pair<ll, ll> want = {1, 0};
            for (auto [p, q] : all)
                if (pred(p, q)) {
                    want = {p, q};
                    break;
                }
            auto got = fractionBinarySearch(pred, n);
            CHECK_EQ(got.first, want.first);
            CHECK_EQ(got.second, want.second);
        };
        for (auto [p, q] : all) check(p, q, false), check(p, q, true);
        for (int it = 0; it < 200; it++) {
            ll v = test::rnd(1, 5000);
            check(test::rnd(0, v + 2), v, it % 2);
        }
    }
    // large n: exact answers and a logarithmic number of calls
    ll n = 1000000000000000000LL;
    for (ll v : {3LL, 1000000007LL, 999999999999999999LL})
        for (ll u : {1LL, v / 2, v - 1}) {
            int calls = 0;
            auto got = fractionBinarySearch([&](ll p, ll q) {
                calls++;
                return (__int128)p * v >= (__int128)u * q;
            }, n);
            ll g = __gcd(u, v);
            CHECK_EQ(got.first, u / g);
            CHECK_EQ(got.second, v / g);
            CHECK(calls <= 1000);
        }
}
