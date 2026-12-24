#include "test.h"
#include "structures/dsu-rollback.cpp"

// component label of every vertex, by flooding the edges still in place
vector<int> labels(int n, const vector<pair<int, int>> &edges) {
    vector<int> lab(n);
    iota(lab.begin(), lab.end(), 0);
    for (bool changed = true; changed;) {
        changed = false;
        for (auto [a, b] : edges)
            if (lab[a] != lab[b]) lab[a] = lab[b] = min(lab[a], lab[b]), changed = true;
    }
    return lab;
}

int main() {
    DsuRollback none;
    CHECK_EQ(none.count(), 0);
    CHECK_EQ(none.snapshot(), 0);

    for (int it = 0; it < 600; it++) {
        int n = it < 20 ? 1 : (int)test::rnd(1, 12);
        DsuRollback dsu(n);
        vector<pair<int, int>> edges;
        vector<pair<int, size_t>> marks{{0, 0}};  // (snapshot, edges at that time)
        for (int q = 0; q < 120; q++) {
            int type = (int)test::rnd(0, 5);
            int a = (int)test::rnd(0, n - 1), b = (int)test::rnd(0, n - 1);
            if (type <= 2) {
                auto lab = labels(n, edges);
                CHECK_EQ(dsu.unite(a, b), lab[a] != lab[b]);
                edges.push_back({a, b});
            } else if (type == 3) {
                marks.push_back({dsu.snapshot(), edges.size()});
            } else if (type == 4) {
                size_t k = test::rnd(0, (long long)marks.size() - 1);
                dsu.rollback(marks[k].first);
                edges.resize(marks[k].second);
                marks.resize(k + 1);
            }
            auto lab = labels(n, edges);
            CHECK_EQ(dsu.same(a, b), lab[a] == lab[b]);
            CHECK_EQ(dsu.find(a) == dsu.find(b), lab[a] == lab[b]);
            CHECK_EQ(dsu.size(a), (int)count(lab.begin(), lab.end(), lab[a]));
            CHECK_EQ(dsu.count(), (int)set<int>(lab.begin(), lab.end()).size());
        }
    }
}
