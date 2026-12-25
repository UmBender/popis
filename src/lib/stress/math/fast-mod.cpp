#include "test.h"
#include "math/fast-mod.cpp"
using u = unsigned long long;

int main() {
    const u top = ~0ULL, half = 1ULL << 32;
    vector<u> mods = {1, 2, 3, 7, half - 1, half, half + 1, 998244353, 1ULL << 63, (1ULL << 63) + 1, top - 1, top};
    for (int it = 0; it < 3000; it++) {
        mods.push_back(test::gen() >> test::rnd(0, 63) | 1);
        mods.push_back(half + test::rnd(-1000, 1000));
    }
    for (u m : mods) {
        FastMod f(m);
        for (u a : {0ULL, 1ULL, m - 1, m, m + 1, top, top - 1}) CHECK_EQ(f.reduce(a), a % m);
        for (int it = 0; it < 100; it++) {
            u a = test::gen(), b = top - test::rnd(0, 100000), c = a / m * m;
            for (u x : {a, b, c, c - 1}) CHECK_EQ(f.reduce(x), x % m);
        }
    }
}
