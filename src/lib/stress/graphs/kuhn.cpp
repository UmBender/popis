#include "test.h"
#include "graphs/kuhn.cpp"

int main() {
    CHECK_EQ(kuhn({}, 3), (pair<int, vector<int>>{0, {-1, -1, -1}}));
    CHECK_EQ(kuhn({{}, {}}, 0), (pair<int, vector<int>>{0, {}}));
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(0, 7), m = (int)test::rnd(0, 7), p = (int)test::rnd(5, 90);
        vector<vector<int>> g(n);
        for (auto& adj : g)
            for (int v = 0; v < m; v++)
                if (test::rnd(0, 99) < p) adj.push_back(v);
        for (auto& adj : g) shuffle(adj.begin(), adj.end(), test::gen);
        // exhaustive search: each left vertex takes a free neighbour or none
        auto best = [&](auto&& self, int u, int taken) -> int {
            if (u == n) return 0;
            int r = self(self, u + 1, taken);
            for (int v : g[u])
                if (!(taken >> v & 1)) r = max(r, 1 + self(self, u + 1, taken | 1 << v));
            return r;
        };
        auto [size, match] = kuhn(g, m);
        CHECK_EQ(size, best(best, 0, 0));
        CHECK_EQ((int)match.size(), m);
        vector<char> used(n, 0);
        int pairs = 0;
        for (int v = 0; v < m; v++) {
            int u = match[v];
            if (u == -1) continue;
            CHECK(!used[u]);
            CHECK(find(g[u].begin(), g[u].end(), v) != g[u].end());
            used[u] = 1, pairs++;
        }
        CHECK_EQ(pairs, size);
    }
}
