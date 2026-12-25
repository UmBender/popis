#include "test.h"
#include "math/mod-sqrt.cpp"
using ll = long long;

// Jacobi symbol by quadratic reciprocity: -1 means a non-residue of the prime n
int jacobi(ll a, ll n) {
    int res = 1;
    for (a %= n; a; a %= n) {
        while (a % 2 == 0) {
            a /= 2;
            if (n % 8 == 3 || n % 8 == 5) res = -res;
        }
        swap(a, n);
        if (a % 4 == 3 && n % 4 == 3) res = -res;
    }
    return n == 1 ? res : 0;
}

int main() {
    for (ll p = 2; p <= 1000; p++) {
        bool prime = true;
        for (ll d = 2; d * d <= p; d++) prime &= p % d != 0;
        if (!prime) continue;
        vector<ll> root(p, -1);
        for (ll x = p - 1; x >= 0; x--) root[x * x % p] = x;
        for (ll a = 0; a < p; a++) CHECK_EQ(modSqrt(a, p), root[a]);
        CHECK_EQ(modSqrt(-1, p), root[p - 1]);
        CHECK_EQ(modSqrt(p + 1, p), 1LL);
    }
    // large primes, several with a high power of two in p - 1
    for (ll p : {998244353LL, 1004535809LL, 469762049LL, 1811939329LL, 1000000007LL})
        for (int it = 0; it < 400; it++) {
            ll x = test::rnd(1, p - 1);
            CHECK_EQ(modSqrt(x * x % p, p), min(x, p - x));
            ll a = test::rnd(1, p - 1), r = modSqrt(a, p);
            if (jacobi(a, p) == -1) CHECK_EQ(r, -1LL);
            else CHECK(r > 0 && r <= p / 2 && r * r % p == a);
        }
}
