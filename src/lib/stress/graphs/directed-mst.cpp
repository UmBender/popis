#include "test.h"
#include "graphs/directed-mst.cpp"

int main() {
    for (int it = 0; it < 40000; it++) {
        int n = (int)test::rnd(1, 7), r = (int)test::rnd(0, n - 1), m = (int)test::rnd(0, 4 * n);
        long long scale = it % 5 == 0 ? 1000000000000LL : 1;
        vector<tuple<int, int, long long>> edges;
        vector<vector<long long>> best(n, vector<long long>(n, LLONG_MAX));  // the cheapest of the parallel arcs
        for (int i = 0; i < m; i++) {
            int a = (int)test::rnd(0, n - 1), b = (int)test::rnd(0, n - 1);
            long long w = test::rnd(-9, 9) * scale;
            edges.push_back({a, b, w});
            best[a][b] = min(best[a][b], w);
        }
        // every choice of one parent per vertex that leads back to the root
        vector<int> par(n, -1);
        long long want = LLONG_MAX;
        auto choose = [&](auto&& self, int v, long long cost) -> void {
            if (v == n) {
                for (int x = 0; x < n; x++) {
                    int y = x;
                    for (int step = 0; step < n && y != r; step++) y = par[y];
                    if (y != r) return;
                }
                want = min(want, cost);
                return;
            }
            if (v == r) return self(self, v + 1, cost);
            for (int p = 0; p < n; p++)
                if (p != v && best[p][v] != LLONG_MAX) par[v] = p, self(self, v + 1, cost + best[p][v]);
        };
        choose(choose, 0, 0);
        auto got = directedMst(n, r, edges);
        CHECK_EQ(got.has_value(), want != LLONG_MAX);
        if (!got) continue;
        CHECK_EQ(got->first, want);
        CHECK_EQ(got->second[r], -1);
        long long sum = 0;
        for (int v = 0; v < n; v++) {
            int y = v;
            for (int step = 0; step < n && y != r; step++) y = got->second[y];
            CHECK_EQ(y, r);
            if (v != r) CHECK(best[got->second[v]][v] != LLONG_MAX), sum += best[got->second[v]][v];
        }
        CHECK_EQ(sum, want);
    }
}
