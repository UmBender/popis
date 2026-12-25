#include "test.h"
#include "math/modint.cpp"
#include "math/subset-convolution.cpp"
using ll = long long;
using Mint = ModInt<998244353>;
const ll M = 998244353;

int main() {
    CHECK_EQ(subsetConvolution(vector<ll>{}, vector<ll>{}), vector<ll>{});
    CHECK_EQ(subsetConvolution(vector<ll>{3000000000LL}, vector<ll>{-3000000000LL}),
             vector<ll>{-9000000000000000000LL});
    for (int it = 0; it < 600; it++) {
        int n = 1 << test::rnd(0, 8);
        ll hi = it % 2 ? 3 : 10000000;
        vector<ll> a = test::rndVec<ll>(n, -hi, hi), b = test::rndVec<ll>(n, -hi, hi);
        // 3^B enumeration of the submasks of every mask
        vector<ll> want(n);
        for (int s = 0; s < n; s++)
            for (int t = s;; t = (t - 1) & s) {
                want[s] += a[t] * b[s ^ t];
                if (t == 0) break;
            }
        CHECK_EQ(subsetConvolution(a, b), want);

        vector<Mint> x(n), y(n);
        for (int s = 0; s < n; s++) x[s] = test::rnd(0, M - 1), y[s] = test::rnd(0, M - 1);
        vector<Mint> got = subsetConvolution(x, y);
        CHECK_EQ((int)got.size(), n);
        for (int s = 0; s < n; s++) {
            ll sum = 0;
            for (int t = s;; t = (t - 1) & s) {
                sum = (sum + (ll)x[t].val() * (ll)y[s ^ t].val()) % M;
                if (t == 0) break;
            }
            CHECK_EQ((ll)got[s].val(), sum);
        }
    }
}
