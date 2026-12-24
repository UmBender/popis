// SPDX-License-Identifier: MIT
// Title: Eulerian walk
// Description: A walk from `start` using every edge exactly once (Hierholzer), directed or not.
// Usage:
//   vector<int> walk = eulerianWalk(n, edges, directed, start);   // edge indices, in walking order
//   empty when there is no such walk from start, or when there are no edges
//   the walk may be closed or open; loops and parallel edges are fine
// Complexity: O(V + E).
vector<int> eulerianWalk(int n, const vector<pair<int, int>> &edges, bool directed, int start) {
    int m = (int)edges.size();
    if (m == 0) return {};
    vector<vector<pair<int, int>>> g(n);
    for (int i = 0; i < m; i++) {
        auto [u, v] = edges[i];
        g[u].push_back({v, i});
        if (!directed) g[v].push_back({u, i});
    }
    vector<char> used(m, 0);
    vector<size_t> pos(n, 0);
    vector<pair<int, int>> st = {{start, -1}};   // vertex, edge that led to it
    vector<int> walk;
    while (!st.empty()) {
        auto [v, in] = st.back();
        if (pos[v] == g[v].size()) {
            if (in >= 0) walk.push_back(in);
            st.pop_back();
            continue;
        }
        auto [to, id] = g[v][pos[v]++];
        if (!used[id]) used[id] = 1, st.push_back({to, id});
    }
    reverse(walk.begin(), walk.end());
    if ((int)walk.size() != m) return {};   // some edge is out of reach
    // wrong degrees leave a gap between consecutive edges
    int at = start;
    for (int id : walk) {
        auto [u, v] = edges[id];
        if (u == at) at = v;
        else if (!directed && v == at) at = u;
        else return {};
    }
    return walk;
}
