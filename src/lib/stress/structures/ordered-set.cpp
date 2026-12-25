#include "test.h"
#include "structures/ordered-set.cpp"

// against a sorted vector, with repeated values as {value, id} and queries out of range
void run(int ops, int range) {
    OrderedSet<pair<int, int>> s;
    OrderedMap<int, int> m;
    vector<pair<int, int>> ref, refMap;
    for (int id = 0; id < ops; id++) {
        int type = (int)test::rnd(0, 3), v = (int)test::rnd(-range, range);
        if (type <= 1) {
            pair<int, int> key{v, id};
            s.insert(key);
            ref.insert(lower_bound(ref.begin(), ref.end(), key), key);
        } else if (type == 2 && !ref.empty()) {
            int i = (int)test::rnd(0, (int)ref.size() - 1);
            CHECK(s.erase(ref[i]));
            ref.erase(ref.begin() + i);
        }
        auto it = lower_bound(refMap.begin(), refMap.end(), pair{v, INT_MIN});
        bool has = it != refMap.end() && it->first == v;
        if (type == 3 && has) m.erase(v), refMap.erase(it);
        else if (has) m[v] = it->second = id;
        else m[v] = id, refMap.insert(it, {v, id});

        CHECK_EQ(s.size(), ref.size());
        CHECK_EQ(m.size(), refMap.size());
        pair<int, int> x{(int)test::rnd(-range - 2, range + 2), (int)test::rnd(-1, id)};
        CHECK_EQ((int)s.order_of_key(x), (int)(lower_bound(ref.begin(), ref.end(), x) - ref.begin()));
        int k = (int)test::rnd(0, (int)ref.size() + 2);
        if (k >= (int)ref.size()) CHECK(s.find_by_order(k) == s.end());
        else CHECK_EQ(*s.find_by_order(k), ref[k]);
        int below = (int)(lower_bound(refMap.begin(), refMap.end(), pair{x.first, INT_MIN}) - refMap.begin());
        CHECK_EQ((int)m.order_of_key(x.first), below);
        k = (int)test::rnd(0, (int)refMap.size() + 2);
        if (k >= (int)refMap.size()) CHECK(m.find_by_order(k) == m.end());
        else CHECK_EQ((pair<int, int>(*m.find_by_order(k))), refMap[k]);
    }
}

int main() {
    for (int it = 0; it < 500; it++) run((int)test::rnd(1, 60), 5);
    for (int it = 0; it < 100; it++) run(500, 1000000000);
}
