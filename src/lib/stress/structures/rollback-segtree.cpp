#include "test.h"
#include "structures/rollback-segtree.cpp"
using ll = long long;

int main() {
    RollbackSegtree none(vector<ll>{});
    none.chmax(0, 0, 1);
    CHECK_EQ(none.min(0, 0), LLONG_MAX);

    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, 40);
        vector<ll> a = test::rndVec<ll>(n, -20, 20);
        const vector<ll> first = a;
        RollbackSegtree seg(a);
        vector<pair<int, vector<ll>>> saved;  // snapshot and a full copy
        auto check = [&](int l, int r) {
            ll want = LLONG_MAX;
            for (int i = l; i < r; i++) want = min(want, a[i]);
            CHECK_EQ(seg.min(l, r), want);
        };
        for (int q = 0; q < 200; q++) {
            int l = (int)test::rnd(0, n), r = (int)test::rnd(l, n);
            int type = (int)test::rnd(0, 4);
            if (type == 0) {
                saved.push_back({seg.snapshot(), a});
            } else if (type == 1 && !saved.empty()) {
                int k = (int)test::rnd(0, (ll)saved.size() - 1);
                seg.rollback(saved[k].first);
                a = saved[k].second;
                saved.resize(k);
            } else if (type == 2) {
                check(l, r);
            } else {
                ll x = test::rnd(-30, 30);
                seg.chmax(l, r, x);
                for (int i = l; i < r; i++) a[i] = max(a[i], x);
            }
        }
        seg.rollback(0);
        a = first;
        for (int i = 0; i < n; i++) check(i, i + 1);
        check(0, n);
    }
}
