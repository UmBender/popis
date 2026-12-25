#include "test.h"
#include "math/modint.cpp"
#include "math/polynomial.cpp"
using ll = long long;
using Mint = ModInt<998244353>;
using Poly = Polynomial<Mint>;

// brute force: sum of a[i] * x^i with repeated squaring
Mint at(const Poly& p, Mint x) {
    Mint res = 0;
    for (size_t i = 0; i < p.a.size(); i++) res += p.a[i] * x.pow((ll)i);
    return res;
}

Poly randomPoly() {
    vector<Mint> c(test::rnd(0, 8));
    for (auto& x : c) x = test::rnd(0, 2) ? test::rnd(0, 998244352) : 0;
    return Poly(c);
}

void same(const Poly& p, const Poly& q) {
    CHECK(p.a.size() == q.a.size());
    for (size_t i = 0; i < p.a.size(); i++) CHECK_EQ(p.a[i], q.a[i]);
}

int main() {
    CHECK(Poly({0, 0}).a.empty());
    CHECK_EQ(Poly().eval(5), Mint(0));
    CHECK(Poly().derivative().a.empty());
    CHECK(Poly().integral().a.empty());
    CHECK(Poly().divRoot(3).first.a.empty());
    for (int it = 0; it < 500; it++) {
        Poly p = randomPoly(), q = randomPoly();
        Poly sum = p + q, product = p * q, slope = p.derivative(), area = p.integral();
        CHECK(sum.a.empty() || sum.a.back() != Mint(0));
        Mint r = test::rnd(0, 998244352);
        auto [quot, rest] = p.divRoot(r);
        CHECK_EQ(rest, at(p, r));
        for (int k = 0; k < 20; k++) {
            Mint x = test::rnd(0, 998244352);
            CHECK_EQ(p.eval(x), at(p, x));
            CHECK_EQ(at(sum, x), at(p, x) + at(q, x));
            CHECK_EQ(at(product, x), at(p, x) * at(q, x));
            CHECK_EQ(at(p, x), at(quot, x) * (x - r) + rest);
        }
        CHECK(area.a.empty() || area.a[0] == Mint(0));
        same(area.derivative(), p);
        for (size_t i = 1; i < p.a.size(); i++) {
            Mint got = i <= slope.a.size() ? slope.a[i - 1] : Mint(0);
            CHECK_EQ(got, p.a[i] * Mint((int)i));
        }
        if (q.a.empty()) continue;
        auto [d, m] = p.divmod(q);
        CHECK(m.a.size() < q.a.size());
        same(d * q + m, p);
    }
    // integer coefficients with 64-bit results
    Polynomial<ll> big({1000000000, 1000000000});
    CHECK_EQ(big.eval(1000000000), 1000000001000000000LL);
}
