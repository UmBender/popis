#include "test.h"
#include "structures/max-add-segtree.cpp"
using ll = long long;

int main() {
    MaxAddSegtree none(0);
    none.add(0, 0, 5);
    CHECK_EQ(none.max(0, 0), LLONG_MIN);

    for (int it = 0; it < 1500; it++) {
        int n = it % 10 == 0 ? 1 : (int)test::rnd(1, 40);
        vector<ll> a(n, 0);
        MaxAddSegtree seg(n);
        for (int q = 0; q < 150; q++) {
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            if (test::rnd(0, 1)) {
                ll v = q % 2 ? test::rnd(-20, 20) : test::rnd(-1000000000000LL, 1000000000000LL);
                seg.add(l, r, v);
                for (int i = l; i < r; i++) a[i] += v;
            } else {
                ll want = LLONG_MIN;
                for (int i = l; i < r; i++) want = max(want, a[i]);
                CHECK_EQ(seg.max(l, r), want);
            }
        }
    }
}
