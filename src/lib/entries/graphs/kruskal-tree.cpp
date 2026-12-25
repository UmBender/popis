// SPDX-License-Identifier: MIT
// Title: Kruskal reconstruction tree
// Description: Each union of Kruskal becomes a node, so the LCA of two leaves holds their
//              minimax edge weight.
// Usage:
//   KruskalTree t(n, edges);   // edges: (u, v, weight) of an undirected graph
//   t.par[x]                   // parent of node x, -1 at the roots
//   t.child[x], t.weight[x]    // {-1, -1} and 0 at the leaves 0..n-1
//   t.leaves[x]                // vertices under x
//   t.total                    // weight of the minimum spanning forest
// Complexity: O(n + m log m) time, O(n + m) memory.
struct KruskalTree {
    vector<int> par, leaves;
    vector<array<int, 2>> child;
    vector<long long> weight;
    long long total;
    KruskalTree(int n, const vector<tuple<int, int, long long>> &edges)
        : par(n, -1), leaves(n, 1), child(n, {-1, -1}), weight(n), total(0) {
        auto sorted = edges;
        stable_sort(sorted.begin(), sorted.end(),
                    [](const auto &a, const auto &b) { return get<2>(a) < get<2>(b); });
        vector<int> top(n);  // union-find whose representative is the newest node
        iota(top.begin(), top.end(), 0);
        auto find = [&](int x) {
            while (top[x] != x) x = top[x] = top[top[x]];
            return x;
        };
        for (auto [u, v, w] : sorted) {
            int a = find(u), b = find(v);
            if (a == b) continue;
            int node = (int)par.size();
            top[a] = top[b] = par[a] = par[b] = node;
            top.push_back(node);
            par.push_back(-1);
            child.push_back({a, b});
            weight.push_back(w);
            leaves.push_back(leaves[a] + leaves[b]);
            total += w;
        }
    }
};
