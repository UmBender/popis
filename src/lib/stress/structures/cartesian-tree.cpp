#include "test.h"
#include "structures/cartesian-tree.cpp"
using ll = long long;

// the first best element of [l, r) is the root of that interval
template <class Cmp> void build(const vector<ll> &a, int l, int r, int up, vector<int> &par, Cmp cmp) {
    if (l >= r) return;
    int m = (int)(min_element(a.begin() + l, a.begin() + r, cmp) - a.begin());
    par[m] = up;
    build(a, l, m, m, par, cmp);
    build(a, m + 1, r, m, par, cmp);
}

int main() {
    CHECK_EQ(cartesianTree(vector<ll>{}), vector<int>{});
    CHECK_EQ(cartesianTree(vector<ll>{7}), vector<int>{-1});

    for (int it = 0; it < 3000; it++) {
        int n = (int)test::rnd(0, 40);
        ll lim = it % 3 == 0 ? 1 : it % 3 == 1 ? 4 : (ll)1e12;
        vector<ll> a = test::rndVec<ll>(n, -lim, lim);
        vector<int> low(n), high(n);
        build(a, 0, n, -1, low, less<ll>());
        build(a, 0, n, -1, high, greater<ll>());
        CHECK_EQ(cartesianTree(a), low);
        CHECK_EQ(cartesianTree(a, greater<ll>()), high);
    }
}
