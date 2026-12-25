#include "test.h"
#include "math/subset-zeta.cpp"
using ll = long long;

int main() {
    vector<ll> empty;
    subsetSum(empty), supersetSum(empty, true);
    CHECK_EQ(empty, vector<ll>{});
    CHECK_EQ(orConv({}, {}), vector<ll>{});
    CHECK_EQ(andConv({}, {}), vector<ll>{});
    CHECK_EQ(orConv({3000000000LL}, {-3000000000LL}), vector<ll>{-9000000000000000000LL});
    CHECK_EQ(andConv({3000000000LL}, {3000000000LL}), vector<ll>{9000000000000000000LL});
    for (int it = 0; it < 600; it++) {
        int n = 1 << test::rnd(0, 8);
        ll hi = it % 2 ? 3 : 10000000;
        vector<ll> a = test::rndVec<ll>(n, -hi, hi), b = test::rndVec<ll>(n, -hi, hi);
        // direct sums over every pair of masks
        vector<ll> below(n), above(n), either(n), both(n);
        for (int s = 0; s < n; s++)
            for (int t = 0; t < n; t++) {
                if ((s & t) == t) below[s] += a[t];
                if ((s & t) == s) above[s] += a[t];
                either[s | t] += a[s] * b[t];
                both[s & t] += a[s] * b[t];
            }
        vector<ll> x = a;
        subsetSum(x);
        CHECK_EQ(x, below);
        subsetSum(x, true);
        CHECK_EQ(x, a);
        supersetSum(x);
        CHECK_EQ(x, above);
        supersetSum(x, true);
        CHECK_EQ(x, a);
        CHECK_EQ(orConv(a, b), either);
        CHECK_EQ(andConv(a, b), both);
    }
}
