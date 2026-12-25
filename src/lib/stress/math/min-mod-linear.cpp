#include "test.h"
#include "math/min-mod-linear.cpp"
using ll = long long;

pair<ll, ll> naive(ll n, ll m, ll a, ll b) {
    pair<ll, ll> best{m, 0};
    for (ll i = 0; i < n; i++) {
        ll v = (ll)(((__int128)a * i + b) % m);
        if (v < 0) v += m;
        best = min(best, {v, i});
    }
    return best;
}

void compare(ll n, ll m, ll a, ll b) { CHECK_EQ(minModLinear(n, m, a, b), naive(n, m, a, b)); }

int main() {
    // every small case, including m = 1, a = 0, n = 1, prime and composite m
    for (ll m = 1; m <= 24; m++)
        for (ll a = 0; a < m; a++)
            for (ll b = 0; b < m; b++)
                for (ll n = 1; n <= m + 2; n++) compare(n, m, a, b);
    for (int it = 0; it < 3000; it++) {
        ll m = test::rnd(1, 100000);
        compare(test::rnd(1, 500), m, test::rnd(-1000000, 1000000), test::rnd(-1000000, 1000000));
    }
    const ll big = 1000000000000000000LL;
    for (ll m : {1000000007LL, 1000000000LL, big, big - 11})
        for (int it = 0; it < 100; it++) compare(test::rnd(1, 2000), m, test::rnd(-big, big), test::rnd(-big, big));
    compare(1, big, 0, -1);
    CHECK_EQ(minModLinear(big, big, 1, 1), (pair<ll, ll>{0, big - 1}));
    CHECK_EQ(minModLinear(big, big, -1, big - 1), (pair<ll, ll>{0, big - 1}));
    CHECK_EQ(minModLinear(big, big, 2, 1), (pair<ll, ll>{1, 0}));
}
