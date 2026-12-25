#include "test.h"
#include "graphs/floyd-warshall.cpp"

int main() {
    for (int it = 0; it < 4000; it++) {
        int n = (int)test::rnd(1, 8);
        long long lo = test::rnd(-6, 0), hi = test::rnd(0, 9);
        int density = (int)test::rnd(1, 9);
        vector<vector<long long>> d(n, vector<long long>(n, FW_INF));
        for (auto &row : d)
            for (auto &x : row)
                if (test::rnd(0, 9) < density) x = test::rnd(lo, hi);
        AllPairs r = floydWarshall(d);
        for (int s = 0; s < n; s++) {
            // Bellman-Ford from s; whoever still improves after n rounds is unbounded
            vector<long long> best(n, FW_INF);
            best[s] = 0;
            for (int round = 0; round < 3 * n; round++)
                for (int u = 0; u < n; u++) {
                    if (best[u] == FW_INF) continue;
                    for (int v = 0; v < n; v++) {
                        if (d[u][v] == FW_INF) continue;
                        long long w = best[u] == FW_NEG_INF ? FW_NEG_INF : best[u] + d[u][v];
                        if (w < best[v]) best[v] = round < n ? w : FW_NEG_INF;
                    }
                }
            for (int t = 0; t < n; t++) {
                CHECK_EQ(r.dist[s][t], best[t]);
                vector<int> p = r.path(s, t);
                if (best[t] == FW_INF || best[t] == FW_NEG_INF) {
                    CHECK(p.empty());
                    continue;
                }
                CHECK(!p.empty() && p.front() == s && p.back() == t && (int)p.size() <= n);
                long long total = 0;
                for (size_t i = 1; i < p.size(); i++) {
                    CHECK(d[p[i - 1]][p[i]] != FW_INF);
                    total += d[p[i - 1]][p[i]];
                }
                CHECK_EQ(total, best[t]);
            }
        }
    }
    // a large negative clique must not overflow
    int n = 200;
    AllPairs r = floydWarshall(vector<vector<long long>>(n, vector<long long>(n, -1000000000000000LL)));
    for (auto &row : r.dist)
        for (long long x : row) CHECK_EQ(x, FW_NEG_INF);
}
