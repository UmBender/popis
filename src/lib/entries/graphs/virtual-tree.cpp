// SPDX-License-Identifier: MIT
// Title: Virtual (auxiliary) tree
// Description: Compresses a rooted tree to k chosen vertices and the LCAs between them.
// Usage:
//   auto [nodes, par] = virtualTree(vs, tin, lca);
//   tin: preorder number of each vertex; lca(u, v): any LCA of the original tree
//   nodes: at most 2k - 1 vertices in tin order, the root first
//   par[i]: parent *vertex* of nodes[i] in the compressed tree, -1 at the root
//   repeated vertices in vs count once; an empty vs gives empty vectors
// Complexity: O(k log k) plus fewer than 3k calls to lca.
template <class F> pair<vector<int>, vector<int>> virtualTree(vector<int> vs, const vector<int> &tin, F lca) {
    auto byTin = [&](int a, int b) { return tin[a] < tin[b]; };
    sort(vs.begin(), vs.end(), byTin);
    // the LCAs of neighbours in preorder are all the LCAs of the set
    for (int i = 0, k = (int)vs.size(); i + 1 < k; i++) {
        int a = lca(vs[i], vs[i + 1]);
        vs.push_back(a);
    }
    sort(vs.begin(), vs.end(), byTin);
    vs.erase(unique(vs.begin(), vs.end()), vs.end());
    vector<int> par(vs.size(), -1);
    for (size_t i = 1; i < vs.size(); i++) par[i] = lca(vs[i - 1], vs[i]);
    return {vs, par};
}
