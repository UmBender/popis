#include "test.h"
#include "structures/xor-trie.cpp"
using ll = long long;

template <int B> void run(int rounds) {
    const ll top = (ll)((1ULL << B) - 1);
    for (int it = 0; it < rounds; it++) {
        XorTrie<B> t;
        multiset<ll> naive;
        ll lim = it % 2 ? min(top, 3LL) : top;
        CHECK_EQ(t.size(), 0);
        CHECK(!t.erase(0));
        CHECK_EQ(t.countLess(0, top), 0);
        for (int op = 0; op < 80; op++) {
            ll v = test::rnd(0, lim);
            if (test::rnd(0, 2)) {
                t.insert(v), naive.insert(v);
            } else {
                auto f = naive.find(v);
                bool had = f != naive.end();
                if (had) naive.erase(f);
                CHECK_EQ(t.erase(v), had);
            }
            CHECK_EQ(t.size(), (int)naive.size());
            ll x = test::rnd(0, lim), y = test::rnd(0, 1) ? x ^ test::rnd(0, lim) : test::rnd(0, top);
            vector<ll> all;
            for (ll s : naive) all.push_back(s ^ x);
            sort(all.begin(), all.end());
            CHECK_EQ(t.countLess(x, y), (int)(lower_bound(all.begin(), all.end(), y) - all.begin()));
            if (B < 62) CHECK_EQ(t.countLess(x, top + 1), (int)all.size());
            if (all.empty()) continue;
            CHECK_EQ(t.minXor(x), all.front());
            CHECK_EQ(t.maxXor(x), all.back());
            int k = (int)test::rnd(0, (ll)all.size() - 1);
            CHECK_EQ(t.kth(x, k), all[k]);
        }
    }
}

int main() {
    run<1>(100);
    run<5>(100);
    run<30>(100);
    run<63>(100);
}
