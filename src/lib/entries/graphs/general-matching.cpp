// SPDX-License-Identifier: MIT
// Title: General matching
// Description: Maximum matching in any graph (Edmonds' blossom): BFS with contraction of odd cycles.
// Usage:
//   auto mate = generalMatching(g);   // g: undirected adjacency lists, both directions
//   mate[v]                           // partner of v, -1 if free
// Complexity: O(V^3).
// Verify: https://judge.yosupo.jp/problem/general_matching
vector<int> generalMatching(const vector<vector<int>>& g) {
    int n = (int)g.size();
    vector<int> mate(n, -1), parent(n), base(n);
    // nearest common base of two even vertices
    auto lca = [&](int a, int b) {
        vector<char> seen(n, 0);
        for (a = base[a]; seen[a] = 1, mate[a] != -1; a = base[parent[mate[a]]]) {}
        for (b = base[b]; !seen[b]; b = base[parent[mate[b]]]) {}
        return b;
    };
    auto search = [&](int root) {
        iota(base.begin(), base.end(), 0);
        parent.assign(n, -1);
        vector<char> even(n, 0), inside(n);
        vector<int> q{root};
        even[root] = 1;
        // walks from v down to the blossom base, pointing parents around the cycle
        auto mark = [&](int v, int top, int child) {
            while (base[v] != top) {
                inside[base[v]] = inside[base[mate[v]]] = 1;
                parent[v] = child;
                child = mate[v];
                v = parent[child];
            }
        };
        for (int i = 0; i < (int)q.size(); i++) {
            int v = q[i];
            for (int u : g[v]) {
                if (base[u] == base[v] || mate[v] == u) continue;
                if (u == root || (mate[u] != -1 && parent[mate[u]] != -1)) {  // u is even: odd cycle
                    int top = lca(v, u);
                    inside.assign(n, 0);
                    mark(v, top, u);
                    mark(u, top, v);
                    for (int w = 0; w < n; w++)
                        if (inside[base[w]]) {
                            base[w] = top;
                            if (!even[w]) even[w] = 1, q.push_back(w);
                        }
                } else if (parent[u] == -1) {
                    parent[u] = v;
                    if (mate[u] == -1) return u;
                    even[mate[u]] = 1;
                    q.push_back(mate[u]);
                }
            }
        }
        return -1;
    };
    for (int root = 0; root < n; root++) {
        if (mate[root] != -1) continue;
        for (int v = search(root); v != -1;) {
            int p = parent[v], next = mate[p];
            mate[v] = p, mate[p] = v;
            v = next;
        }
    }
    return mate;
}
