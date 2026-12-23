#include "test.h"
#include "math/modint.cpp"
#include "math/matrix.cpp"
using ll = long long;
using ld = long double;
using Mint = ModInt<998244353>;
using MM = Matrix<Mint>;

template <class T> vector<vector<T>> naiveMul(const vector<vector<T>> &a, const vector<vector<T>> &b) {
    int n = (int)a.size(), m = (int)b.size(), k = m ? (int)b[0].size() : 0;
    vector<vector<T>> c(n, vector<T>(k, T(0)));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < k; j++)
            for (int t = 0; t < m; t++) c[i][j] += a[i][t] * b[t][j];
    return c;
}

vector<vector<Mint>> rndMint(int n, int m, int hi) {
    vector<vector<Mint>> a(n, vector<Mint>(m));
    for (auto &r : a)
        for (auto &x : r) x = test::rnd(0, 4) ? test::rnd(0, hi) : 0;  // some zeros
    return a;
}

int main() {
    {
        Matrix<ll> a({{1, 2}, {3, 4}}), b({{5, 6}, {7, 8}});
        CHECK_EQ(a.n, 2);
        CHECK_EQ(a.m, 2);
        CHECK_EQ((a * b).a, (vector<vector<ll>>{{19, 22}, {43, 50}}));
        CHECK_EQ((b * a).a, (vector<vector<ll>>{{23, 34}, {31, 46}}));
        CHECK_EQ((a + b).a, (vector<vector<ll>>{{6, 8}, {10, 12}}));
        CHECK_EQ((a - b).a, (vector<vector<ll>>{{-4, -4}, {-4, -4}}));
        CHECK_EQ(a * (vector<ll>{1, -1}), (vector<ll>{-1, -1}));
        CHECK_EQ(a.pow(0).a, Matrix<ll>::identity(2).a);
        CHECK_EQ(a.pow(1).a, a.a);
        CHECK_EQ(a.pow(3).a, (a * a * a).a);
        CHECK_EQ(a.transpose().a, (vector<vector<ll>>{{1, 3}, {2, 4}}));
        CHECK(a * Matrix<ll>::identity(2) == a);
        CHECK(!(a == b));
        a[0][1] = 7;
        CHECK_EQ(a[0][1], 7LL);
        const Matrix<ll> c = a;
        CHECK_EQ(c[0][1], 7LL);
    }
    {  // rectangular: (2 x 3) * (3 x 1), and a zero matrix
        Matrix<ll> a({{1, 2, 3}, {4, 5, 6}}), b({{1}, {0}, {-1}});
        auto c = a * b;
        CHECK_EQ(c.n, 2);
        CHECK_EQ(c.m, 1);
        CHECK_EQ(c.a, (vector<vector<ll>>{{-2}, {-2}}));
        CHECK_EQ(a.transpose().n, 3);
        Matrix<ll> z(2, 3);
        CHECK_EQ(z.a, (vector<vector<ll>>(2, vector<ll>(3, 0))));
        CHECK_EQ((z * b).a, (vector<vector<ll>>{{0}, {0}}));
        Matrix<ll> e;
        CHECK_EQ(e.n, 0);
        CHECK_EQ(e.pow(5).n, 0);
    }
    {  // Fibonacci modulo 998244353: [[1,1],[1,0]]^n = [[F(n+1), F(n)], [F(n), F(n-1)]]
        MM f({{1, 1}, {1, 0}});
        CHECK_EQ(f.pow(10)[0][1].val(), 55);
        vector<Mint> fib = {0, 1};
        for (int i = 2; i <= 1000; i++) fib.push_back(fib[i - 1] + fib[i - 2]);
        CHECK(f.pow(1000)[0][1] == fib[1000]);
        CHECK(f.pow(999)[0][0] == fib[1000]);
        // F(10^18) mod 998244353 by the doubling identity F(2k) = F(k) (2 F(k+1) - F(k))
        auto fibPair = [&](auto self, ll n) -> pair<Mint, Mint> {  // (F(n), F(n+1))
            if (n == 0) return {0, 1};
            auto [x, y] = self(self, n / 2);
            Mint c = x * (2 * y - x), d = x * x + y * y;
            return n % 2 ? pair{d, c + d} : pair{c, d};
        };
        CHECK(f.pow(1000000000000000000LL)[0][1] == fibPair(fibPair, 1000000000000000000LL).first);
    }
    // product and power against the definition, ModInt
    for (int it = 0; it < 300; it++) {
        int n = (int)test::rnd(1, 7), m = (int)test::rnd(1, 7), k = (int)test::rnd(1, 7);
        int hi = it % 2 ? 998244352 : 3;
        auto a = rndMint(n, m, hi), b = rndMint(m, k, hi), c = rndMint(m, k, hi);
        CHECK((MM(a) * MM(b)).a == naiveMul(a, b));
        auto sum = b;
        for (int i = 0; i < m; i++)
            for (int j = 0; j < k; j++) sum[i][j] += c[i][j];
        CHECK((MM(a) * (MM(b) + MM(c))).a == naiveMul(a, sum));
        CHECK((MM(b) + MM(c) - MM(c)).a == b);
        vector<Mint> v(m);
        for (auto &x : v) x = test::rnd(0, hi);
        auto av = MM(a) * v;
        for (int i = 0; i < n; i++) {
            Mint s = 0;
            for (int j = 0; j < m; j++) s += a[i][j] * v[j];
            CHECK(av[i] == s);
        }
        auto sq = rndMint(n, n, hi);
        ll e = test::rnd(0, 20);
        auto want = MM::identity(n).a;
        for (int t = 0; t < e; t++) want = naiveMul(want, sq);
        CHECK(MM(sq).pow(e).a == want);
        auto t = MM(a).transpose();
        for (int i = 0; i < n; i++)
            for (int j = 0; j < m; j++) CHECK(t[j][i] == a[i][j]);
    }
    // long double entries
    for (int it = 0; it < 200; it++) {
        int n = (int)test::rnd(1, 6), m = (int)test::rnd(1, 6), k = (int)test::rnd(1, 6);
        vector<vector<ld>> a(n, vector<ld>(m)), b(m, vector<ld>(k));
        for (auto &r : a)
            for (auto &x : r) x = test::rndReal(-2, 2);
        for (auto &r : b)
            for (auto &x : r) x = test::rndReal(-2, 2);
        auto got = (Matrix<ld>(a) * Matrix<ld>(b)).a, want = naiveMul(a, b);
        for (int i = 0; i < n; i++)
            for (int j = 0; j < k; j++) CHECK_NEAR(got[i][j], want[i][j], 1e-15);
    }
    // a 50 x 50 power with exponent ~1e18: A^e (A^f) = A^(e+f)
    {
        int n = 50;
        MM a(rndMint(n, n, 998244352));
        ll e = 1000000000000000000LL - 12345, f = 12345;
        CHECK(a.pow(e) * a.pow(f) == a.pow(e + f));
    }
}
