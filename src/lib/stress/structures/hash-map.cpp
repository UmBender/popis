#include "test.h"
#include "structures/hash-map.cpp"
using ll = long long;

// against std::map: finds, insertions, erasures and the full contents
template <class K, class Gen> void run(int ops, Gen key) {
    HashMap<K, int> h;
    map<K, int> ref;
    for (int i = 0; i < ops; i++) {
        K k = key();
        int type = (int)test::rnd(0, 3);
        if (type <= 1) h[k] += i, ref[k] += i;
        else if (type == 2) CHECK_EQ((bool)h.erase(k), ref.erase(k) > 0);
        else {
            auto it = h.find(k);
            CHECK_EQ(it != h.end(), ref.count(k) > 0);
            if (it != h.end()) CHECK_EQ(it->second, ref[k]);
        }
        CHECK_EQ(h.size(), ref.size());
    }
    map<K, int> got;
    for (auto &[k, v] : h) got[k] = v;
    CHECK(got == ref);
}

int main() {
    for (int it = 0; it < 500; it++) run<ll>(200, [] { return test::rnd(-20, 20); });
    for (int it = 0; it < 100; it++) run<ll>(2000, [] { return test::rnd(-300, 300) * (1LL << 40); });
    for (int it = 0; it < 100; it++) run<int>(2000, [] { return (int)test::rnd(-300, 300) * (1 << 16); });
    for (int it = 0; it < 200; it++)
        run<pair<int, int>>(1000, [] { return pair{(int)test::rnd(-8, 8), (int)test::rnd(-8, 8)}; });
    run<ll>(100000, [] { return test::rnd(LLONG_MIN, LLONG_MAX); });
}
