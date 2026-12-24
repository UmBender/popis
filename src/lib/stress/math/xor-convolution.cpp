#include "test.h"
#include "math/xor-convolution.cpp"
using ll = long long;

void compare(const vector<ll> &a, const vector<ll> &b) {
    vector<ll> want(a.size(), 0);
    for (size_t i = 0; i < a.size(); i++)
        for (size_t j = 0; j < b.size(); j++) want[i ^ j] += a[i] * b[j];
    CHECK_EQ(xorConv(a, b), want);
}

int main() {
    compare({}, {});
    compare({7}, {-6});
    for (int it = 0; it < 3000; it++) {
        int n = 1 << test::rnd(0, 7);
        ll hi = it % 3 == 0 ? 3 : it % 3 == 1 ? 1000 : 10000000;  // 128^3 * 1e14 = 2.1e20 > limit
        if (it % 3 == 2) n = min(n, 32);                          // 32^3 * 1e14 = 3.3e18
        compare(test::rndVec<ll>(n, -hi, hi), test::rndVec<ll>(n, -hi, hi));
    }
    for (int it = 0; it < 3; it++)
        compare(test::rndVec<ll>(1 << 11, -10000, 10000), test::rndVec<ll>(1 << 11, -10000, 10000));
    // 64-bit results
    compare({1000000000, -1000000000}, {1000000000, 1000000000});
}
