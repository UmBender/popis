// SPDX-License-Identifier: MIT
// Title: Gomory-Hu tree (Gusfield)
// Description: Tree whose path minimum between u and v equals the u-v minimum cut of an undirected graph.
// Usage:
//   auto tree = gomoryHu(n, edges);   // edges: {u, v, capacity}, undirected, 0-indexed
//   tree[v] = {parent, weight}        // vertex 0 is the root: {-1, 0}
// The tree gives cut values only: its subtrees are not guaranteed to be minimum cuts.
// Complexity: n - 1 maximum flows.
vector<pair<int, long long>> gomoryHu(int n, const vector<tuple<int, int, long long>> &edges) {
    vector<pair<int, long long>> tree(n, {0, 0});
    if (n > 0) tree[0] = {-1, 0};
    for (int i = 1; i < n; i++) {
        Dinic<long long> d(n);
        for (auto [u, v, c] : edges) d.addEdge(u, v, c), d.addEdge(v, u, c);
        int p = tree[i].first;
        tree[i].second = d.flow(i, p);
        vector<char> side = d.minCut();
        for (int j = i + 1; j < n; j++)
            if (side[j] && tree[j].first == p) tree[j].first = i;
    }
    return tree;
}
