// SPDX-License-Identifier: MIT
// Title: Kuhn
// Description: Maximum bipartite matching by augmenting paths, after a greedy start.
// Usage:
//   auto [k, match] = kuhn(g, m);   // g[u]: right vertices (0..m-1) of left vertex u
//   match[v]                        // left partner of right vertex v, -1 if free
// Complexity: O(V E).
// Verify: https://judge.yosupo.jp/problem/bipartite_matching
pair<int, vector<int>> kuhn(const vector<vector<int>>& g, int m) {
    int n = (int)g.size(), size = 0, root = 0;
    vector<int> match(m, -1), seen(m, -1);
    vector<char> used(n, 0);
    for (int u = 0; u < n; u++)
        for (int v : g[u])
            if (match[v] == -1) {
                match[v] = u, used[u] = 1, size++;
                break;
            }
    auto augment = [&](auto&& self, int u) -> bool {
        for (int v : g[u]) {
            if (seen[v] == root) continue;
            seen[v] = root;
            if (match[v] == -1 || self(self, match[v])) {
                match[v] = u;
                return true;
            }
        }
        return false;
    };
    for (; root < n; root++)
        if (!used[root] && augment(augment, root)) size++;
    return {size, match};
}
