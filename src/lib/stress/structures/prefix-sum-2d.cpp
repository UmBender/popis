#include "test.h"
#include "structures/prefix-sum-2d.cpp"
using ll = long long;

int main() {
    PrefixSum2D<ll> none({});
    CHECK_EQ(none.sum(0, 0, 0, 0), 0LL);
    PrefixSum2D<ll> one(vector<vector<ll>>{{(ll)-4e12}});
    CHECK_EQ(one.sum(0, 0, 1, 1), (ll)-4e12);

    for (int it = 0; it < 200; it++) {
        int h = (int)test::rnd(0, 6), w = h ? (int)test::rnd(0, 6) : 0;
        ll lim = it % 2 ? 3 : (ll)1e12;
        vector<vector<ll>> a(h);
        for (auto &row : a) row = test::rndVec<ll>(w, -lim, lim);
        PrefixSum2D<ll> s(a);
        for (int x1 = 0; x1 <= h; x1++)
            for (int x2 = x1; x2 <= h; x2++)
                for (int y1 = 0; y1 <= w; y1++)
                    for (int y2 = y1; y2 <= w; y2++) {
                        ll want = 0;
                        for (int x = x1; x < x2; x++)
                            for (int y = y1; y < y2; y++) want += a[x][y];
                        CHECK_EQ(s.sum(x1, y1, x2, y2), want);
                    }
    }
}
