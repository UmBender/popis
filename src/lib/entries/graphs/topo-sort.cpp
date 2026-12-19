// SPDX-License-Identifier: MIT
// Title: Topological sort
// Description: Kahn's topological order of a directed graph; a short result means a cycle.
// Usage:
//   vector<int> order = topoSort(g);         // g: vector<vector<int>> adjacency list
//   vector<int> order = topoSort(g, true);   // the lexicographically smallest order
//   order.size() < n iff g has a cycle; then order holds the vertices not on a cycle nor reachable
//   from one, in a valid order
// Complexity: O(n + m), O((n + m) log n) for the smallest order.
// Verify: https://cses.fi/problemset/task/1679
inline vector<int> topoSort(const vector<vector<int>> &g, bool smallest = false) {
    int n = (int)g.size();
    vector<int> indeg(n, 0), order, ready;  // ready: no in-edges left (a min-heap if smallest)
    for (auto &adj : g)
        for (int v : adj) indeg[v]++;
    auto push = [&](int v) {
        ready.push_back(v);
        if (smallest) push_heap(ready.begin(), ready.end(), greater<>());
    };
    for (int v = 0; v < n; v++)
        if (indeg[v] == 0) push(v);
    while (!ready.empty()) {
        if (smallest) pop_heap(ready.begin(), ready.end(), greater<>());
        int u = ready.back();
        ready.pop_back(), order.push_back(u);
        for (int v : g[u])
            if (--indeg[v] == 0) push(v);
    }
    return order;
}
