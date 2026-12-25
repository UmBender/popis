#include "test.h"
#include "math/euler-phi.cpp"
#include "math/totient-mobius-sums.cpp"
using ll = long long;

int main() {
    // independent sieve, one pass per prime over its multiples
    const int N = 1000000;
    vector<ll> phi(N + 1), mu(N + 1, 1);
    iota(phi.begin(), phi.end(), 0);
    mu[0] = 0;
    vector<bool> composite(N + 1);
    for (int p = 2; p <= N; p++) {
        if (composite[p]) continue;
        for (int m = p; m <= N; m += p) {
            composite[m] = true;
            phi[m] -= phi[m] / p;
            mu[m] = m / p % p == 0 ? 0 : -mu[m];
        }
    }
    partial_sum(phi.begin(), phi.end(), phi.begin());
    partial_sum(mu.begin(), mu.end(), mu.begin());

    for (int b : {0, 1, 2, 10, 100, 5000, 200000}) {
        TotientMobiusSums s(b);
        vector<int> ns = {0, 1, 2, 3, b, b + 1, N, N - 1};
        for (int it = 0; it < 6; it++) ns.push_back((int)test::rnd(0, b < 100 ? 20000 : N));
        for (int n : ns) {
            if (n > N) continue;
            CHECK_EQ((ll)s.phi(n), phi[n]);
            CHECK_EQ(s.mobius(n), mu[n]);
        }
    }
    // beyond long long: two sieve limits agree, and match the count of coprime pairs
    const ll n = 6000000000LL;
    TotientMobiusSums s(1000000), t(1500000);
    __int128 sum = s.phi(n);
    CHECK(sum == t.phi(n));
    CHECK(sum > (__int128)LLONG_MAX);
    CHECK_EQ(s.mobius(n), t.mobius(n));
    __int128 pairs = 0;
    for (ll l = 1, r; l <= n; l = r + 1) {
        ll q = n / l;
        r = n / q;
        pairs += (__int128)(t.mobius(r) - t.mobius(l - 1)) * q * q;
    }
    CHECK(2 * sum - 1 == pairs);
}
