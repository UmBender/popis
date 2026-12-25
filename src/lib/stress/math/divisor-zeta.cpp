#include "test.h"
#include "math/divisor-zeta.cpp"
using ll = long long;

int main() {
    vector<ll> empty;
    divisorSum(empty), multipleSum(empty, true);
    CHECK_EQ(empty, vector<ll>{});
    CHECK_EQ(gcdConv({}, {}), vector<ll>{});
    CHECK_EQ(lcmConv({7}, {7}), vector<ll>{0});
    CHECK_EQ(gcdConv({9, 3000000000LL}, {9, 3000000000LL}),
             (vector<ll>{0, 9000000000000000000LL}));
    for (int it = 0; it < 600; it++) {
        int n = it < 201 ? it : (int)test::rnd(0, 200);
        ll hi = it % 2 ? 3 : 10000000;
        vector<ll> a = test::rndVec<ll>(n + 1, -hi, hi), b = test::rndVec<ll>(n + 1, -hi, hi);
        vector<ll> down = a, up = a, byGcd(n + 1), byLcm(n + 1);
        for (int i = 1; i <= n; i++) down[i] = up[i] = 0;
        for (int d = 1; d <= n; d++)
            for (int m = 1; m <= n; m++)
                if (m % d == 0) down[m] += a[d], up[d] += a[m];
        for (int i = 1; i <= n; i++)
            for (int j = 1; j <= n; j++) {
                int g = gcd(i, j);
                byGcd[g] += a[i] * b[j];
                if (i / g * j <= n) byLcm[i / g * j] += a[i] * b[j];
            }
        vector<ll> x = a;  // index 0 is left as it was
        divisorSum(x);
        CHECK_EQ(x, down);
        divisorSum(x, true);
        CHECK_EQ(x, a);
        multipleSum(x);
        CHECK_EQ(x, up);
        multipleSum(x, true);
        CHECK_EQ(x, a);
        CHECK_EQ(gcdConv(a, b), byGcd);
        CHECK_EQ(lcmConv(a, b), byLcm);
    }
}
