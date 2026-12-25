// SPDX-License-Identifier: MIT
// Title: Tree diameter
// Description: A longest path of a tree with non-negative weights, by two sweeps.
// Usage:
//   auto [len, path] = treeDiameter(g);   // g[u]: (v, weight), both directions
//   len                                   // total weight of a longest path
//   path                                  // its vertices, from one end to the other
// Complexity: O(n) time and memory.
pair<long long, vector<int>> treeDiameter(const vector<vector<pair<int, long long>>> &g) {
    int n = (int)g.size();
    if (n == 0) return {0, {}};
    vector<long long> dist(n);
    vector<int> par(n);
    // farthest vertex from s, leaving in par the paths back to s
    auto farthest = [&](int s) {
        int best = s;
        dist[s] = 0, par[s] = -1;
        vector<int> todo{s};
        while (!todo.empty()) {
            int v = todo.back();
            todo.pop_back();
            if (dist[v] > dist[best]) best = v;
            for (auto [u, w] : g[v])
                if (u != par[v]) par[u] = v, dist[u] = dist[v] + w, todo.push_back(u);
        }
        return best;
    };
    int end = farthest(farthest(0));
    vector<int> path;
    for (int v = end; v != -1; v = par[v]) path.push_back(v);
    return {dist[end], path};
}
