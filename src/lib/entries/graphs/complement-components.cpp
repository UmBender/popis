// SPDX-License-Identifier: MIT
// Title: Connected components of the complement graph
// Description: Components of the graph that has exactly the missing edges, without building it.
// Usage:
//   auto comps = complementComponents(g);
//   g: simple undirected adjacency lists (each edge in both lists)
//   comps: ordered by smallest vertex, which comes first in its component
// Complexity: O(n + m) time and memory.
vector<vector<int>> complementComponents(const vector<vector<int>> &g) {
    int n = g.size();
    // unvisited vertices, the smallest at the back
    vector<int> rest(n), keep, mark(n, -1);
    iota(rest.rbegin(), rest.rend(), 0);
    vector<vector<int>> comps;
    while (!rest.empty()) {
        vector<int> comp = {rest.back()};
        rest.pop_back();
        for (size_t i = 0; i < comp.size(); i++) {
            int u = comp[i];
            for (int v : g[u]) mark[v] = u;
            keep.clear();
            // a vertex stays only if it is a neighbor of u, so it is paid by an edge
            for (int v : rest) (mark[v] == u ? keep : comp).push_back(v);
            rest.swap(keep);
        }
        comps.push_back(comp);
    }
    return comps;
}
