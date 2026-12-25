// SPDX-License-Identifier: MIT
// Title: Edge coloring
// Description: Colors the edges of a simple graph with at most maxdeg + 1 colors (Misra-Gries).
// Usage:
//   auto color = edgeColoring(n, edges);   // color[i] in 0..maxdeg, for edges[i]
// Complexity: O(V E).
// Verify: https://judge.yosupo.jp/problem/bipartite_edge_coloring
vector<int> edgeColoring(int n, const vector<pair<int, int>>& edges) {
    vector<int> deg(n, 0);
    for (auto [u, v] : edges) deg[u]++, deg[v]++;
    int k = n ? *max_element(deg.begin(), deg.end()) + 1 : 1;
    vector<vector<int>> at(n, vector<int>(k, -1));  // at[v][c]: neighbor through color c
    vector<int> spare(n, 0);                        // a color unused at v
    auto firstFree = [&](int v) {
        int c = 0;
        while (c + 1 < k && at[v][c] != -1) c++;
        return c;
    };
    for (auto [u, v] : edges) {
        // fan of u: the color of (u, fan[i + 1]) is free at fan[i]
        vector<int> fan{v}, col{-1}, pos(k, -1);
        int d = spare[v];
        while (at[u][d] != -1 && pos[d] == -1) {
            pos[d] = (int)fan.size();
            fan.push_back(at[u][d]), col.push_back(d);
            d = spare[fan.back()];
        }
        int last = (int)fan.size() - 1;
        if (at[u][d] != -1) {
            // swap colors c and d along the path that leaves u through d
            int c = spare[u], j = pos[d];
            vector<int> path{u};
            for (int x = at[u][d], next = c; x != -1; x = at[x][next], next ^= c ^ d)
                path.push_back(x);
            for (int x : path) swap(at[x][c], at[x][d]);
            int end = path.back();
            spare[end] = at[end][c] == -1 ? c : d;
            col[j] = c;
            if (end != fan[j - 1]) last = j - 1;
        }
        // rotate the fan: each edge takes the color of the next one, the last takes d
        for (int i = 1; i <= last; i++) at[u][col[i]] = at[fan[i]][col[i]] = -1;
        for (int i = 0; i <= last; i++) {
            int now = i < last ? col[i + 1] : d;
            at[u][now] = fan[i], at[fan[i]][now] = u;
            if (i) spare[fan[i]] = col[i];
        }
        spare[u] = firstFree(u);
        spare[v] = firstFree(v);
    }
    vector<int> color;
    for (auto [u, v] : edges)
        color.push_back((int)(find(at[u].begin(), at[u].end(), v) - at[u].begin()));
    return color;
}
