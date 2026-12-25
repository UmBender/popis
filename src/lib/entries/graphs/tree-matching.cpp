// SPDX-License-Identifier: MIT
// Title: Maximum matching in a forest
// Description: Greedy from the leaves up: match each vertex with its parent when both are free.
// Usage:
//   auto mate = treeMatching(g);   // g: undirected adjacency list of a forest
//   mate[v]                        // partner of v, or -1 if v is free
// Complexity: O(n) time and memory.
vector<int> treeMatching(const vector<vector<int>> &g) {
    int n = (int)g.size();
    vector<int> mate(n, -1), par(n, -2), order;  // par -2: not visited yet
    for (int root = 0; root < n; root++) {
        if (par[root] != -2) continue;
        par[root] = -1;
        order.push_back(root);
        for (size_t i = order.size() - 1; i < order.size(); i++) {
            int v = order[i];
            for (int u : g[v])
                if (u != par[v]) par[u] = v, order.push_back(u);
        }
    }
    // reverse BFS order: every child is decided before its parent
    for (int i = n - 1; i >= 0; i--) {
        int v = order[i], p = par[v];
        if (p >= 0 && mate[v] == -1 && mate[p] == -1) mate[v] = p, mate[p] = v;
    }
    return mate;
}
