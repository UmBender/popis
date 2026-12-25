#include "test.h"
#include "math/continued-fractions.cpp"
using ll = long long;

void check(long double x, ll n) {
    long double best = 1e18;
    for (ll q = 1; q <= n; q++) {
        ll near = llroundl(floorl(x * q));
        for (ll p : {near, near + 1}) {
            p = max(0LL, min(n, p));
            best = min(best, fabsl(x - (long double)p / q));
        }
    }
    auto [p, q] = bestApproximation(x, n);
    CHECK(p >= 0 && p <= n && q >= 1 && q <= n);
    CHECK(fabsl(x - (long double)p / q) <= best + 1e-15L);
}

int main() {
    for (ll n = 1; n <= 200; n++) {
        for (long double x : {0.0L, 0.5L, 1.0L, acosl(-1), expl(1), sqrtl(2), 250.5L, 1e-9L})
            check(x, n);
        for (int it = 0; it < 60; it++) {
            check((long double)test::rnd(0, 2000) / test::rnd(1, 500), n);
            check(test::rndReal(0, 1), n);
            check(test::rndReal(0, 300), n);
        }
    }
}
