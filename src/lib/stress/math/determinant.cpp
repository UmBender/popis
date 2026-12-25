#include "test.h"
#include "math/modint.cpp"
#include "math/determinant.cpp"
using ll = long long;
using Mint = ModInt<998244353>;

// sum over all permutations, modulo m
ll bySum(const vector<vector<ll>> &a, ll m) {
    int n = (int)a.size();
    vector<int> p(n);
    iota(p.begin(), p.end(), 0);
    __int128 total = 0;
    do {
        int inversions = 0;
        for (int i = 0; i < n; i++)
            for (int j = i + 1; j < n; j++) inversions += p[i] > p[j];
        __int128 term = 1 % m;
        for (int i = 0; i < n; i++) {
            ll r = a[i][p[i]] % m;
            term = term * (r < 0 ? r + m : r) % m;
        }
        total = (total + (inversions % 2 ? m - term : term)) % m;
    } while (next_permutation(p.begin(), p.end()));
    return (ll)total;
}

int main() {
    CHECK_EQ(determinantMod({}, 7), 1LL);
    CHECK_EQ(determinantMod({}, 1), 0LL);
    CHECK(determinant(vector<vector<Mint>>{}) == Mint(1));
    CHECK_NEAR(determinant(vector<vector<double>>{{0, 1}, {1, 0}}), -1.0, 1e-12);
    const ll mods[] = {1, 2, 6, 12, 97, 1000000000, 998244353, 1000000000000000000LL, LLONG_MAX};
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, it % 100 == 0 ? 7 : 5);
        ll m = mods[it % 9];
        ll hi = it % 2 ? 3 : 2000000000000000000LL;
        vector<vector<ll>> a(n, vector<ll>(n));
        for (auto &row : a)
            for (auto &x : row) x = test::rnd(0, 3) ? test::rnd(-hi, hi) : 0;
        CHECK_EQ(determinantMod(a, m), bySum(a, m));
        vector<vector<Mint>> f(n, vector<Mint>(n));
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) f[i][j] = a[i][j];
        CHECK_EQ((ll)determinant(f).val(), bySum(a, 998244353));
        if (it % 2) {  // small integers: exact in double up to rounding
            vector<vector<double>> d(n, vector<double>(n));
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) d[i][j] = (double)a[i][j];
            ll big = 1000000007, want = bySum(a, big);
            if (want > big / 2) want -= big;
            CHECK_NEAR(determinant(d), (double)want, 1e-6);
        }
    }
}
