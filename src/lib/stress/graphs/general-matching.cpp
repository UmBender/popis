#include "test.h"
#include "graphs/general-matching.cpp"

// checks that mate is a matching of g and returns its size
static int size(const vector<vector<int>>& g, const vector<int>& mate) {
    int n = (int)g.size(), pairs = 0;
    CHECK_EQ((int)mate.size(), n);
    for (int v = 0; v < n; v++) {
        int u = mate[v];
        if (u == -1) continue;
        CHECK(u != v);
        CHECK_EQ(mate[u], v);
        CHECK(find(g[v].begin(), g[v].end(), u) != g[v].end());
        pairs += u > v;
    }
    return pairs;
}

static void add(vector<vector<int>>& g, int u, int v) { g[u].push_back(v), g[v].push_back(u); }

int main() {
    CHECK(generalMatching({}).empty());
    CHECK_EQ(generalMatching({{0}}), (vector<int>{-1}));
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(1, 12), m = (int)test::rnd(0, it % 2 ? 2 * n : n * n / 2);
        vector<vector<int>> g(n);
        for (int e = 0; e < m; e++) add(g, (int)test::rnd(0, n - 1), (int)test::rnd(0, n - 1));
        // DP over the set of vertices still available
        vector<int> dp(1 << n, 0);
        for (int s = 1; s < (1 << n); s++) {
            int v = __builtin_ctz(s);
            dp[s] = dp[s & (s - 1)];
            for (int u : g[v])
                if (u != v && (s >> u & 1)) dp[s] = max(dp[s], 1 + dp[s ^ (1 << v) ^ (1 << u)]);
        }
        CHECK_EQ(size(g, generalMatching(g)), dp.back());
    }
    // larger graphs: many odd cycles with a perfect matching hidden under shuffled labels
    for (int it = 0; it < 200; it++) {
        int n = 2 * (int)test::rnd(10, 60);
        vector<int> id(n);
        iota(id.begin(), id.end(), 0);
        shuffle(id.begin(), id.end(), test::gen);
        vector<vector<int>> g(n);
        for (int v = 0; v < n; v += 2) add(g, id[v], id[v + 1]);
        for (int e = 0; e < n; e++) {
            int a = (int)test::rnd(0, n - 3), b = a + 1, c = a + 2;
            add(g, id[a], id[b]), add(g, id[b], id[c]), add(g, id[c], id[a]);
        }
        for (auto& adj : g) shuffle(adj.begin(), adj.end(), test::gen);
        CHECK_EQ(size(g, generalMatching(g)), n / 2);
    }
}
