#include "test.h"
#include "structures/fenwick-2d-offline.cpp"
using ll = long long;

int main() {
    OfflineFenwick2D<ll> none({});
    CHECK_EQ(none.sum(5, 5), 0LL);
    CHECK_EQ(none.sum(-5, -5, 5, 5), 0LL);

    for (int it = 0; it < 400; it++) {
        int n = (int)test::rnd(1, 30);
        ll lim = it % 2 ? 4 : (ll)1e9;
        vector<pair<ll, ll>> pts(n);
        for (auto &[x, y] : pts) x = test::rnd(-lim, lim), y = test::rnd(-lim, lim);
        OfflineFenwick2D<ll> f(pts);
        map<pair<ll, ll>, ll> naive;
        // a query bound: at, just past or away from a registered coordinate
        auto bound = [&](bool first) {
            auto &p = pts[test::rnd(0, n - 1)];
            ll c = first ? p.first : p.second;
            return test::rnd(0, 2) ? c + test::rnd(0, 1) : test::rnd(-lim - 2, lim + 2);
        };
        for (int op = 0; op < 80; op++) {
            auto p = pts[test::rnd(0, n - 1)];
            ll v = test::rnd(-1e12, 1e12);
            f.add(p.first, p.second, v);
            naive[p] += v;
            ll x1 = bound(true), x2 = bound(true), y1 = bound(false), y2 = bound(false);
            if (x1 > x2) swap(x1, x2);
            if (y1 > y2) swap(y1, y2);
            ll rect = 0, corner = 0;
            for (auto &[q, w] : naive) {
                if (q.first >= x1 && q.first < x2 && q.second >= y1 && q.second < y2) rect += w;
                if (q.first < x2 && q.second < y2) corner += w;
            }
            CHECK_EQ(f.sum(x1, y1, x2, y2), rect);
            CHECK_EQ(f.sum(x2, y2), corner);
        }
    }
}
