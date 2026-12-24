// SPDX-License-Identifier: MIT
// Title: Bellman-Ford
// Description: Single-source shortest paths with negative weights; marks what a negative cycle reaches.
// Usage:
//   auto r = bellmanFord(n, edges, s);   // edges: {u, v, weight}, directed, 0-indexed
//   r.dist[v]   // LLONG_MAX: unreachable; LLONG_MIN: reached through a negative cycle
//   r.par[v]    // previous vertex; -1 at s and at unreachable ones; unspecified when dist is LLONG_MIN
//   keep |weight| * n * edges.size() below 9e18
// Complexity: O(V E).
struct BellmanFord {
    vector<long long> dist;
    vector<int> par;
};
BellmanFord bellmanFord(int n, const vector<array<long long, 3>> &edges, int s) {
    BellmanFord r{vector<long long>(n, LLONG_MAX), vector<int>(n, -1)};
    r.dist[s] = 0;
    // n - 1 rounds settle the paths; an edge that still improves later hangs from a negative cycle
    for (int round = 0; round < 2 * n; round++) {
        bool changed = false;
        for (auto [u, v, w] : edges) {
            if (r.dist[u] == LLONG_MAX || r.dist[v] == LLONG_MIN) continue;
            if (r.dist[u] != LLONG_MIN && r.dist[u] + w >= r.dist[v]) continue;
            bool negative = r.dist[u] == LLONG_MIN || round >= n - 1;
            r.dist[v] = negative ? LLONG_MIN : r.dist[u] + w;
            r.par[v] = (int)u;
            changed = true;
        }
        if (!changed) break;
    }
    return r;
}
