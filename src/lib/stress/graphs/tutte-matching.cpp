#include "test.h"
#include "graphs/tutte-matching.cpp"

int main() {
    CHECK_EQ(tutteMatchingSize(0, {}), 0);
    CHECK_EQ(tutteMatchingSize(3, {{1, 1}}), 0);
    for (int it = 0; it < 6000; it++) {
        int n = (int)test::rnd(1, 12), m = (int)test::rnd(0, it % 2 ? 2 * n : n * n / 2);
        vector<pair<int, int>> edges;
        vector<int> adj(n, 0);
        for (int e = 0; e < m; e++) {
            int u = (int)test::rnd(0, n - 1), v = (int)test::rnd(0, n - 1);
            edges.push_back({u, v});
            if (u != v) adj[u] |= 1 << v, adj[v] |= 1 << u;
        }
        // DP over the set of vertices still available
        vector<int> dp(1 << n, 0);
        for (int s = 1; s < (1 << n); s++) {
            int v = __builtin_ctz(s);
            dp[s] = dp[s & (s - 1)];
            for (int u = v + 1; u < n; u++)
                if ((s & adj[v]) >> u & 1) dp[s] = max(dp[s], 1 + dp[s ^ (1 << v) ^ (1 << u)]);
        }
        CHECK_EQ(tutteMatchingSize(n, edges), dp.back());
    }
}
