#include "test.h"
#include "graphs/bellman-ford.cpp"
using ll = long long;

int main() {
    const ll INF = LLONG_MAX, BIG = 1000000000000000000LL;
    for (int it = 0; it < 20000; it++) {
        int n = (int)test::rnd(1, 6), m = (int)test::rnd(0, 10), s = (int)test::rnd(0, n - 1);
        ll low = it % 2 ? -5 : -1;
        vector<array<ll, 3>> edges;
        for (int i = 0; i < m; i++) edges.push_back({test::rnd(0, n - 1), test::rnd(0, n - 1), test::rnd(low, 9)});
        // Floyd-Warshall; values are clamped so that negative cycles cannot overflow
        vector<vector<ll>> d(n, vector<ll>(n, INF));
        for (int v = 0; v < n; v++) d[v][v] = 0;
        for (auto [u, v, w] : edges) d[u][v] = min(d[u][v], w);
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (d[i][k] != INF && d[k][j] != INF) d[i][j] = min(d[i][j], max(-BIG, d[i][k] + d[k][j]));
        BellmanFord r = bellmanFord(n, edges, s);
        for (int v = 0; v < n; v++) {
            ll want = d[s][v];
            for (int k = 0; k < n; k++)
                if (d[s][k] != INF && d[k][k] < 0 && d[k][v] != INF) want = LLONG_MIN;
            CHECK_EQ(r.dist[v], want);
            if (want == INF || (v == s && want == 0)) CHECK_EQ(r.par[v], -1);
            if (want == INF || want == LLONG_MIN || v == s) continue;
            int p = r.par[v];
            CHECK(p >= 0);
            bool tight = false;
            for (auto [a, b, w] : edges) tight |= a == p && b == v && r.dist[p] + w == r.dist[v];
            CHECK(tight);
            int x = v;
            for (int step = 0; step < n && x != s; step++) x = r.par[x];
            CHECK_EQ(x, s);
        }
    }
    // 64-bit distances
    BellmanFord r = bellmanFord(4, {{2, 3, 1000000000000LL}, {1, 2, 1000000000000LL}, {0, 1, -3000000000000LL}}, 0);
    CHECK_EQ(r.dist[3], -1000000000000LL);
}
