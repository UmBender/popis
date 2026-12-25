#include "test.h"
#include "math/modint.cpp"
#include "math/linear-recurrence.cpp"
#include "math/ntt.cpp"
#include "math/bostan-mori.cpp"
using ll = long long;
using Mint = ModInt<998244353>;
const ll M = 998244353;

int main() {
    CHECK_EQ(bostanMori({}, {1, 2}, 5), 0LL);
    CHECK_EQ(bostanMori({6}, {2}, 0), 3LL);
    CHECK_EQ(bostanMori({6}, {2}, 7), 0LL);
    for (int it = 0; it < 500; it++) {
        // direct division of the series: s[i] = (p[i] - sum q[j] s[i-j]) / q[0]
        vector<ll> p(test::rnd(1, 9)), q(test::rnd(1, 7));
        for (auto& x : p) x = test::rnd(-M, M);
        for (auto& x : q) x = test::rnd(0, 2) ? test::rnd(0, M - 1) : 0;
        q[0] = test::rnd(1, M - 1);
        vector<Mint> s(301);
        for (int i = 0; i <= 300; i++) {
            s[i] = i < (int)p.size() ? Mint(p[i]) : Mint(0);
            for (int j = 1; j <= i && j < (int)q.size(); j++) s[i] -= Mint(q[j]) * s[i - j];
            s[i] /= Mint(q[0]);
        }
        for (ll k : {0LL, 1LL, test::rnd(0, 300), 300LL})
            CHECK_EQ(bostanMori(p, q, k), (ll)s[k].val());
    }
    for (int it = 0; it < 100; it++) {
        // a linear recurrence as a fraction, against the simulation and Kitamasa
        int n = (int)test::rnd(1, 6);
        vector<Mint> c(n), terms(2001);
        for (auto& x : c) x = test::rnd(0, M - 1);
        for (int i = 0; i < n; i++) terms[i] = test::rnd(0, M - 1);
        for (int i = n; i <= 2000; i++)
            for (int j = 0; j < n; j++) terms[i] += c[j] * terms[i - 1 - j];
        vector<ll> p(n), q(n + 1);
        q[0] = 1;
        for (int j = 0; j < n; j++) q[j + 1] = (M - (ll)c[j].val()) % M;
        for (int i = 0; i < n; i++) {
            Mint x = 0;
            for (int j = 0; j <= i; j++) x += Mint(q[j]) * terms[i - j];
            p[i] = (ll)x.val();
        }
        ll k = test::rnd(0, 2000);
        CHECK_EQ(bostanMori(p, q, k), (ll)terms[k].val());
        vector<Mint> first(terms.begin(), terms.begin() + n);
        for (ll big : {test::rnd(0, 1000000000000000000LL), 1000000000000000000LL})
            CHECK_EQ(bostanMori(p, q, big), (ll)linearRecurrence(first, c, big).val());
    }
}
