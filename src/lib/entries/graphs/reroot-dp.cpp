// SPDX-License-Identifier: MIT
// Title: Rerooting DP
// Description: A tree DP answered with every vertex as the root, without needing an inverse.
// Usage:
//   auto ans = reroot<T>(g, merge, e, addVertex, addEdge);
//   merge(a, b)       // associative, with neutral element e
//   addVertex(acc, v) // DP of v from the merged contributions of its children
//   addEdge(x, v, u)  // contribution to v of its child u, whose DP is x
//   ans[v]            // DP of v with v as the root of its tree
// Complexity: O(n) calls of the functions and O(n) memory, for a forest.
template <class T, class Merge, class AddVertex, class AddEdge>
vector<T> reroot(const vector<vector<int>> &g, Merge merge, const T &e, AddVertex addVertex,
                 AddEdge addEdge) {
    int n = (int)g.size();
    vector<int> par(n, -2), order;  // BFS order of every tree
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
    // down[v]: what v contributes to its parent; up[v]: what the parent contributes to v
    vector<T> down(n, e), up(n, e), ans(n, e);
    for (int i = n - 1; i >= 0; i--) {
        int v = order[i];
        if (par[v] < 0) continue;
        T acc = e;
        for (int u : g[v])
            if (u != par[v]) acc = merge(acc, down[u]);
        down[v] = addEdge(addVertex(acc, v), par[v], v);
    }
    for (int v : order) {
        int d = (int)g[v].size();
        auto from = [&](int i) { return g[v][i] == par[v] ? up[v] : down[g[v][i]]; };
        vector<T> suffix(d + 1, e);
        for (int i = d - 1; i >= 0; i--) suffix[i] = merge(from(i), suffix[i + 1]);
        T prefix = e;
        for (int i = 0; i < d; i++) {
            int u = g[v][i];
            if (u != par[v]) up[u] = addEdge(addVertex(merge(prefix, suffix[i + 1]), v), u, v);
            prefix = merge(prefix, from(i));
        }
        ans[v] = addVertex(prefix, v);
    }
    return ans;
}
