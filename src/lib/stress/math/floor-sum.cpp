#include "test.h"
#include "math/floor-sum.cpp"
using ll = long long;

// direct loop: {sum of floors, sum of remainders}
pair<ll, ll> naive(ll n, ll m, ll a, ll b) {
    __int128 floors = 0, rems = 0;
    for (ll i = 0; i < n; i++) {
        __int128 v = (__int128)a * i + b, q = v / m;
        if (v % m < 0) q--;
        floors += q, rems += v - q * m;
    }
    return {(ll)floors, (ll)rems};
}

void compare(ll n, ll m, ll a, ll b) {
    auto [floors, rems] = naive(n, m, a, b);
    CHECK_EQ(floorSum(n, m, a, b), floors);
    CHECK_EQ(modSum(n, m, a, b), rems);
}

int main() {
    for (int it = 0; it < 4000; it++) {
        ll n = test::rnd(0, 60), m = test::rnd(1, it % 2 ? 12 : 1000);
        compare(n, m, test::rnd(-3000, 3000), test::rnd(-3000, 3000));
    }
    const ll big = 1000000000000LL;
    for (int it = 0; it < 300; it++) {
        ll m = big - test::rnd(0, 1000);
        compare(test::rnd(0, 2000), m, test::rnd(-big, big), test::rnd(-big, big));
    }
    compare(0, 1, 5, 5);
    compare(1, big, -1, -1);
    compare(2000, 1, 1000000000, -1000000000000000000LL);
    // large n, closed forms: with m = 1 the sum is a line; with a = m - 1 = 1 it counts halves
    CHECK_EQ(floorSum(big, 1, 7, -3), (ll)((__int128)7 * big * (big - 1) / 2 - (__int128)3 * big));
    CHECK_EQ(modSum(big, 2, 1, 0), big / 2);
    CHECK_EQ(floorSum(4000000, 2, 1, 0), (ll)1999999LL * 2000000);
    CHECK_EQ(floorSum(big, big, 1, 0), 0LL);
    CHECK_EQ(floorSum(big, big, -1, 0), -(big - 1));
}
