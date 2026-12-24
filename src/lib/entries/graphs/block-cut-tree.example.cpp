// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> edges = {{0, 1}, {1, 2}, {2, 0}, {2, 3}, {3, 4}, {4, 5}, {5, 3}};
    vector<vector<int>> g(7);
    for (auto [u, v] : edges) g[u].push_back(v), g[v].push_back(u);
    BlockCutTree t(g);
    for (size_t b = 0; b < t.blocks.size(); b++) {
        sort(t.blocks[b].begin(), t.blocks[b].end());
        cout << "bloco " << b << ":";
        for (int v : t.blocks[b]) cout << ' ' << v;
        cout << '\n';
    }
    cout << "articulações:";
    for (int v = 0; v < 7; v++)
        if (t.cut[v]) cout << ' ' << v;
    cout << "\nnós da árvore: " << t.tree.size() << '\n';
}
