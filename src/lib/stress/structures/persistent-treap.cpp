#include "test.h"
#include "structures/persistent-treap.cpp"

int main() {
    for (int it = 0; it < 150; it++) {
        PersistentTreap<int> pt;
        vector<int> root{0};
        vector<vector<int>> ref{{}};
        auto add = [&](int t, vector<int> v) { root.push_back(t), ref.push_back(v); };
        auto pick = [&] { return (int)test::rnd(0, (int)root.size() - 1); };
        CHECK_EQ(pt.build({}), 0);
        for (int step = 0; step < 150; step++) {
            int kind = (int)test::rnd(0, 3), a = pick(), b = test::rnd(0, 3) ? pick() : a;
            if (kind == 0) {
                vector<int> v = test::rndVec<int>((int)test::rnd(0, 8), -3, 3);
                add(pt.build(v), v);
            } else if (kind == 1) {
                int k = (int)test::rnd(0, (int)ref[a].size());
                auto [x, y] = pt.split(root[a], k);
                add(x, {ref[a].begin(), ref[a].begin() + k});
                add(y, {ref[a].begin() + k, ref[a].end()});
            } else if (ref[a].size() + ref[b].size() <= 120) {
                vector<int> v = ref[a];
                v.insert(v.end(), ref[b].begin(), ref[b].end());
                add(pt.merge(root[a], root[b]), v);
            }
            int c = pick();  // any version, old or new
            CHECK_EQ(pt.size(root[c]), (int)ref[c].size());
            CHECK_EQ(pt.values(root[c]), ref[c]);
            for (int i = 0; i < (int)ref[c].size(); i++) CHECK_EQ(pt.get(root[c], i), ref[c][i]);
        }
        for (int c = 0; c < (int)root.size(); c++) CHECK_EQ(pt.values(root[c]), ref[c]);
    }
    // a sequence pasted onto itself many times shares its nodes
    PersistentTreap<int> pt;
    int t = pt.build({7});
    for (int i = 0; i < 20; i++) t = pt.merge(t, t);
    CHECK_EQ(pt.size(t), 1 << 20);
    CHECK(pt.node.size() < 5000);
    CHECK_EQ(pt.get(t, (1 << 20) - 1), 7);
}
