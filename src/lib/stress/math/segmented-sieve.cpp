#include "test.h"
#include "math/segmented-sieve.cpp"
using ll = long long;

bool isPrime(ll x) {
    if (x < 4) return x >= 2;
    if (x % 2 == 0) return false;
    for (ll d = 3; d * d <= x; d += 2)
        if (x % d == 0) return false;
    return true;
}

void check(ll lo, ll hi) {
    vector<ll> want, got = segmentedSieve(lo, hi);
    for (ll x = lo; x < hi; x++)
        if (isPrime(x)) want.push_back(x);
    CHECK(got == want);
}

int main() {
    for (ll lo = 0; lo <= 60; lo++)
        for (ll hi = 0; hi <= 130; hi++) check(lo, hi);
    for (ll p : {2, 3, 5, 7, 11, 13, 97, 181, 191, 1009, 31607})
        for (ll d = -2; d <= 2; d++) check(max(0LL, p * p - 30 + d), p * p + d), check(p * p + d, p * p + 30);
    for (int it = 0; it < 300; it++) {
        ll lo = test::rnd(0, 1000000);
        check(lo, lo + test::rnd(0, 300));
    }
    check(1000000, 1100000);  // several blocks
    check(1000000000000LL - 150, 1000000000000LL);
    check(999999999989LL, 999999999990LL);
    for (int n = -1; n <= 500; n++) {
        vector<int> want;
        for (int x = 2; x <= n; x++)
            if (isPrime(x)) want.push_back(x);
        CHECK(primesUpTo(n) == want);
    }
    auto big = primesUpTo(1000000);
    CHECK_EQ(big.size(), (size_t)78498);
    for (size_t i = 0; i < big.size(); i += 97) CHECK(isPrime(big[i]));
}
