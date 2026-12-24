// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(5);
    for (auto [u, v] : {pair{0, 1}, {0, 2}, {1, 3}, {1, 4}})
        g[u].push_back(v), g[v].push_back(u);
    HLD h(g);
    vector<int> at(5);
    for (int v = 0; v < 5; v++) at[h.pos[v]] = v;
    cout << "lca(3, 2) = " << h.lca(3, 2) << '\n';
    cout << "caminho 4 -> 2:";
    for (auto [l, r, up] : h.path(4, 2))
        for (int i = 0; i < r - l; i++) cout << ' ' << at[up ? r - 1 - i : l + i];
    cout << '\n';
    // valor em aresta fica no filho: o LCA sai do caminho
    int arestas = 0;
    for (auto [l, r] : h.segments(4, 2, true)) arestas += r - l;
    cout << "arestas de 4 a 2: " << arestas << '\n';
}
