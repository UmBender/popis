#include "test.h"
#include "graphs/kruskal-tree.cpp"

int main() {
    const long long INF = LLONG_MAX;
    for (int it = 0; it < 1500; it++) {
        int n = (int)test::rnd(1, 8), m = (int)test::rnd(0, 12);
        vector<tuple<int, int, long long>> edges;
        vector<vector<long long>> d(n, vector<long long>(n, INF));
        for (int i = 0; i < m; i++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            long long w = test::rnd(-2, 3);
            edges.push_back({u, v, w});
            d[u][v] = d[v][u] = min(d[u][v], w);
        }
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++) d[i][j] = min(d[i][j], max(d[i][k], d[k][j]));
        // spanning forest by brute force: most edges without a cycle, then least weight
        pair<int, long long> best{0, 0};
        for (int mask = 0; mask < 1 << m; mask++) {
            vector<int> comp(n);
            iota(comp.begin(), comp.end(), 0);
            pair<int, long long> have{0, 0};
            bool forest = true;
            for (int i = 0; i < m && forest; i++) {
                if (!(mask >> i & 1)) continue;
                auto [u, v, w] = edges[i];
                int a = comp[u], b = comp[v];
                forest = a != b;
                replace(comp.begin(), comp.end(), a, b);
                have.first--, have.second += w;
            }
            if (forest) best = min(best, have);
        }
        KruskalTree t(n, edges);
        int nodes = (int)t.par.size();
        CHECK_EQ(t.total, best.second);
        CHECK_EQ(nodes, n - best.first);
        CHECK((int)t.child.size() == nodes && (int)t.weight.size() == nodes && (int)t.leaves.size() == nodes);
        for (int x = 0; x < nodes; x++) {
            if (x < n) {
                CHECK(t.child[x][0] == -1 && t.child[x][1] == -1 && t.weight[x] == 0 && t.leaves[x] == 1);
                continue;
            }
            auto [a, b] = t.child[x];
            CHECK(a != b && t.par[a] == x && t.par[b] == x);
            CHECK_EQ(t.leaves[x], t.leaves[a] + t.leaves[b]);
            if (x > n) CHECK(t.weight[x - 1] <= t.weight[x]);
        }
        for (int u = 0; u < n; u++)
            for (int v = 0; v < n; v++) {
                if (u == v) continue;
                set<int> up;
                for (int x = u; x != -1; x = t.par[x]) up.insert(x);
                int lca = v;
                while (lca != -1 && !up.count(lca)) lca = t.par[lca];
                CHECK_EQ(lca == -1 ? INF : t.weight[lca], d[u][v]);
            }
    }
}
