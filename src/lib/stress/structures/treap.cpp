#include "test.h"
#include "structures/treap.cpp"
using ll = long long;

int main() {
    Treap<> none;
    CHECK_EQ(none.size(), 0);
    CHECK_EQ(none.sum(0, 0), 0LL);
    none.reverse(0, 0);
    CHECK_EQ(none.values(), vector<ll>{});

    for (int it = 0; it < 600; it++) {
        int n = it % 4 == 0 ? 0 : (int)test::rnd(1, 20);
        ll bound = it % 3 == 0 ? 2 : (ll)1e15;  // repeated values or large sums
        vector<ll> a = test::rndVec<ll>(n, -bound, bound);
        Treap<ll> s(a);
        for (int q = 0; q < 200; q++) {
            int type = (int)test::rnd(0, 4), m = (int)a.size();
            int l = (int)test::rnd(0, m), r = (int)test::rnd(0, m);
            if (l > r) swap(l, r);
            if (type == 0 && m < 60) {
                ll v = test::rnd(-bound, bound);
                s.insert(l, v), a.insert(a.begin() + l, v);
            } else if (type == 1 && m > 0) {
                int i = (int)test::rnd(0, m - 1);
                s.erase(i), a.erase(a.begin() + i);
            } else if (type == 2) {
                s.reverse(l, r), reverse(a.begin() + l, a.begin() + r);
            } else if (type == 3 && q % 5 == 0) {
                s.reverse(0, m), reverse(a.begin(), a.end());
            } else {
                CHECK_EQ(s.sum(l, r), accumulate(a.begin() + l, a.begin() + r, 0LL));
            }
            CHECK_EQ(s.size(), (int)a.size());
            if (q % 7 == 0) CHECK_EQ(s.values(), a);
        }
        CHECK_EQ(s.values(), a);
        while (!a.empty()) s.erase(0), a.erase(a.begin());
        CHECK_EQ(s.size(), 0);
        s.insert(0, 7);
        CHECK_EQ(s.values(), vector<ll>{7});
    }
    // balanced even when elements arrive in order
    const int n = 200000;
    Treap<> big;
    for (int i = 0; i < n; i++) big.insert(i, i);
    big.reverse(0, n);
    CHECK_EQ(big.sum(0, 1), (ll)n - 1);
    CHECK_EQ(big.sum(0, n), (ll)n * (n - 1) / 2);
}
