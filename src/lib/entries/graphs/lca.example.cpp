// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(7);
    for (auto [u, v] : {pair{0, 1}, {0, 2}, {1, 3}, {1, 4}, {2, 5}, {4, 6}})
        g[u].push_back(v), g[v].push_back(u);
    LCA l(g);
    cout << "lca(3, 6) = " << l.lca(3, 6) << '\n';
    cout << "lca(3, 5) = " << l.lca(3, 5) << '\n';
    cout << "dist(6, 5) = " << l.dist(6, 5) << '\n';
    cout << "1 é ancestral de 6: " << (l.isAncestor(1, 6) ? "sim" : "não") << '\n';
}
