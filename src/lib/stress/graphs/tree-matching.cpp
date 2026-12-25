#include "test.h"
#include "graphs/tree-matching.cpp"

int main() {
    CHECK(treeMatching({}).empty());
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(1, 14);
        vector<vector<int>> g = test::rndTree(n);
        if (it % 2)  // cut edges to get forests
            for (int v = 0; v < n; v++)
                if (test::rnd(0, 3) == 0 && !g[v].empty()) {
                    int u = g[v].back();
                    g[v].pop_back();
                    g[u].erase(find(g[u].begin(), g[u].end(), v));
                }
        vector<int> best(1 << n);
        for (int mask = 1; mask < 1 << n; mask++) {
            int v = __builtin_ctz(mask), rest = mask & (mask - 1);
            best[mask] = best[rest];
            for (int u : g[v])
                if (rest >> u & 1) best[mask] = max(best[mask], 1 + best[rest ^ 1 << u]);
        }
        vector<int> mate = treeMatching(g);
        int matched = 0;
        for (int v = 0; v < n; v++) {
            if (mate[v] == -1) continue;
            matched++;
            CHECK(mate[mate[v]] == v);
            CHECK(count(g[v].begin(), g[v].end(), mate[v]) == 1);
        }
        CHECK_EQ(matched / 2, best.back());
    }
    // a long path: deep trees must not overflow the stack
    vector<int> mate = treeMatching(test::rndTree(200000, 1));
    CHECK_EQ(count(mate.begin(), mate.end(), -1), 0);
}
