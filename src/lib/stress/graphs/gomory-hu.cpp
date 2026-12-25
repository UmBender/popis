#include "test.h"
#include "graphs/dinic.cpp"
#include "graphs/gomory-hu.cpp"
using ll = long long;

int main() {
    CHECK(gomoryHu(0, {}).empty());
    CHECK_EQ(gomoryHu(1, {}), (vector<pair<int, ll>>{{-1, 0}}));
    for (int it = 0; it < 600; it++) {
        int n = (int)test::rnd(2, 8), m = (int)test::rnd(0, 14);
        ll top = it % 2 ? (ll)1e12 : 3;
        vector<tuple<int, int, ll>> edges;
        for (int e = 0; e < m; e++)
            edges.push_back({(int)test::rnd(0, n - 1), (int)test::rnd(0, n - 1), test::rnd(0, top)});
        auto tree = gomoryHu(n, edges);
        CHECK_EQ((int)tree.size(), n);
        CHECK_EQ(tree[0], (pair<int, ll>{-1, 0}));
        // path minimum in the tree, by walking up from both ends
        auto query = [&](int a, int b) {
            vector<ll> down(n, -1);  // minimum from a up to each ancestor
            ll low = LLONG_MAX;
            for (int v = a, steps = 0; v != -1; low = min(low, tree[v].second), v = tree[v].first) {
                CHECK(steps++ < n);  // the parents form a tree
                down[v] = low;
            }
            low = LLONG_MAX;
            while (down[b] == -1) low = min(low, tree[b].second), b = tree[b].first;
            return min(low, down[b]);
        };
        for (int u = 0; u < n; u++)
            for (int v = u + 1; v < n; v++) {
                Dinic<ll> d(n);
                for (auto [a, b, c] : edges) d.addEdge(a, b, c), d.addEdge(b, a, c);
                CHECK_EQ(query(u, v), d.flow(u, v));
            }
    }
}
