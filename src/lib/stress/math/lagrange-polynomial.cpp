#include "test.h"
#include "math/modint.cpp"
#include "math/lagrange-polynomial.cpp"

template <class Mint> void check(int maxN, int iterations) {
    int p = Mint::mod();
    for (int it = 0; it < iterations; it++) {
        int n = (int)test::rnd(0, min(maxN, p));
        vector<Mint> a(n), xs, ys;
        for (auto& c : a) c = test::rnd(0, 2) ? test::rnd(0, p - 1) : 0;  // trailing zeros stay
        set<int> used;
        while ((int)xs.size() < n) {
            int x = (int)test::rnd(0, p - 1);
            if (used.insert(x).second) xs.push_back(x);
        }
        for (Mint x : xs) {
            Mint y = 0, power = 1;
            for (Mint c : a) y += c * power, power *= x;
            ys.push_back(y);
        }
        CHECK(interpolate(xs, ys) == a);
    }
}

int main() {
    using Mint = ModInt<998244353>;
    CHECK(interpolate(vector<Mint>{}, vector<Mint>{}).empty());
    CHECK(interpolate(vector<Mint>{5}, vector<Mint>{7}) == vector<Mint>{7});
    check<ModInt<2>>(2, 200);
    check<ModInt<13>>(13, 2000);
    check<Mint>(12, 2000);
    check<ModInt<2147483647>>(60, 100);
}
