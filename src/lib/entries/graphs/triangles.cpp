// SPDX-License-Identifier: MIT
// Title: Triangle enumeration
// Description: Visits every triangle of a simple undirected graph exactly once.
// Usage:
//   triangles(g, [&](int u, int v, int w) { ... });
//   g: simple undirected adjacency lists (each edge in both lists)
//   the order of the calls and of u, v, w is unspecified
// Complexity: O(n + m sqrt(m)) time, O(n + m) memory.
template <class F> void triangles(const vector<vector<int>> &g, F &&f) {
    int n = g.size();
    // point each edge at the endpoint of larger (degree, index): out-degrees are O(sqrt(m))
    vector<vector<int>> out(n);
    for (int u = 0; u < n; u++)
        for (int v : g[u])
            if (pair(g[u].size(), u) < pair(g[v].size(), v)) out[u].push_back(v);
    vector<int> mark(n, -1);
    for (int u = 0; u < n; u++) {
        for (int v : out[u]) mark[v] = u;
        for (int v : out[u])
            for (int w : out[v])
                if (mark[w] == u) f(u, v, w);
    }
}
