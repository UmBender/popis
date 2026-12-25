#include "test.h"
#include "math/modint.cpp"
#include "math/lagrange-interpolation.cpp"

template <class Mint> Mint eval(const vector<Mint>& a, Mint x) {
    Mint res = 0, p = 1;
    for (Mint c : a) res += c * p, p *= x;
    return res;
}

template <class Mint> void check(int maxN, int iterations) {
    int p = Mint::mod();
    for (int it = 0; it < iterations; it++) {
        int n = (int)test::rnd(0, min(maxN, p));
        vector<Mint> a(n), ys(n), consecutive(n), xs;
        for (auto& c : a) c = test::rnd(0, 3) ? test::rnd(0, p - 1) : 0;
        set<int> used;
        while ((int)xs.size() < n) {
            int x = (int)test::rnd(0, p - 1);
            if (used.insert(x).second) xs.push_back(x);
        }
        for (int i = 0; i < n; i++) ys[i] = eval(a, xs[i]), consecutive[i] = eval(a, Mint(i));
        vector<Mint> queries = {0, -1, test::rnd(0, p - 1), test::rnd(0, p - 1)};
        if (n) queries.push_back(xs[test::rnd(0, n - 1)]), queries.push_back(test::rnd(0, n - 1));
        for (Mint x : queries) {
            CHECK_EQ(interpolateAt(xs, ys, x), eval(a, x));
            CHECK_EQ(interpolateAt(consecutive, x), eval(a, x));
        }
    }
}

int main() {
    check<ModInt<2>>(2, 200);
    check<ModInt<13>>(13, 2000);
    check<ModInt<1000000007>>(12, 2000);
    check<ModInt<2147483647>>(40, 100);
}
