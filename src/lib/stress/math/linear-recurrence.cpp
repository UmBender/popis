#include "test.h"
#include "math/modint.cpp"
#include "math/linear-recurrence.cpp"
using ll = long long;
template <class Mint> using Square = vector<vector<Mint>>;

template <class Mint> Square<Mint> mul(const Square<Mint>& a, const Square<Mint>& b) {
    int n = (int)a.size();
    Square<Mint> c(n, vector<Mint>(n));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            for (int k = 0; k < n; k++) c[i][j] += a[i][k] * b[k][j];
    return c;
}

// brute force for large k: power of the companion matrix applied to (s[n-1], ..., s[0])
template <class Mint> Mint byMatrix(const vector<Mint>& s, const vector<Mint>& c, ll k) {
    int n = (int)c.size();
    Square<Mint> step(n, vector<Mint>(n)), power = step;
    for (int i = 0; i < n; i++) power[i][i] = 1, step[0][i] = c[i];
    for (int i = 1; i < n; i++) step[i][i - 1] = 1;
    for (; k; k >>= 1, step = mul(step, step))
        if (k & 1) power = mul(power, step);
    Mint res = 0;
    for (int j = 0; j < n; j++) res += power[n - 1][j] * s[n - 1 - j];
    return res;
}

template <class Mint> void check(int iterations) {
    int p = Mint::mod();
    for (int it = 0; it < iterations; it++) {
        int n = (int)test::rnd(1, 6), extra = (int)test::rnd(0, 3);
        vector<Mint> c(n), terms(2001);
        for (auto& x : c) x = test::rnd(0, 2) ? test::rnd(0, p - 1) : 0;
        for (int i = 0; i < n; i++) terms[i] = test::rnd(0, p - 1);
        for (int i = n; i <= 2000; i++)
            for (int j = 0; j < n; j++) terms[i] += c[j] * terms[i - 1 - j];
        vector<Mint> s(terms.begin(), terms.begin() + n + extra);  // may be longer than c
        for (ll k : {0LL, (ll)n - 1, (ll)n, test::rnd(0, 2000), 2000LL})
            CHECK_EQ(linearRecurrence(s, c, k), terms[k]);
        for (ll k : {test::rnd(0, 1000000000000000000LL), 1000000000000000000LL, LLONG_MAX})
            CHECK_EQ(linearRecurrence(s, c, k), byMatrix(s, c, k));
    }
}

int main() {
    using Mint = ModInt<998244353>;
    CHECK_EQ(linearRecurrence(vector<Mint>{}, vector<Mint>{}, 5), Mint(0));
    CHECK_EQ(linearRecurrence(vector<Mint>{4}, vector<Mint>{}, 0), Mint(0));
    check<ModInt<2>>(100);
    check<Mint>(200);
    check<ModInt<2147483647>>(100);
}
