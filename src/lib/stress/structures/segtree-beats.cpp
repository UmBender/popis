#include "test.h"
#include "structures/segtree-beats.cpp"
using ll = long long;

int main() {
    SegtreeBeats none(vector<ll>{});
    none.add(0, 0, 1);
    none.chmin(0, 0, 1);
    CHECK_EQ(none.sum(0, 0), 0LL);

    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, 40);
        // few distinct values (many ties), or values near the extremes
        ll scale = it % 3 == 0 ? 250000000000LL : 1;
        auto value = [&] { return test::rnd(-4, 4) * scale + (it % 6 == 0 ? test::rnd(-2, 2) : 0); };
        vector<ll> a(n);
        for (ll &v : a) v = value();
        SegtreeBeats seg(a);
        for (int q = 0; q < 200; q++) {
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            int type = (int)test::rnd(0, 3);
            if (type < 3) {
                ll x = value();
                if (type == 0) seg.chmin(l, r, x);
                if (type == 1) seg.chmax(l, r, x);
                if (type == 2) seg.add(l, r, x);
                for (int i = l; i < r; i++) a[i] = type == 0 ? min(a[i], x) : type == 1 ? max(a[i], x) : a[i] + x;
            } else {
                ll sum = 0, lo = LLONG_MAX, hi = LLONG_MIN;
                for (int i = l; i < r; i++) sum += a[i], lo = min(lo, a[i]), hi = max(hi, a[i]);
                CHECK_EQ(seg.sum(l, r), sum);
                CHECK_EQ(seg.min(l, r), lo);
                CHECK_EQ(seg.max(l, r), hi);
            }
        }
    }
}
