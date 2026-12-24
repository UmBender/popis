// SPDX-License-Identifier: MIT
int main() {
    // vertices are numbered in preorder, so tin[v] == v; up[v] is the parent
    vector<int> up = {0, 0, 1, 1, 3, 3, 0, 6}, depth(8, 0), tin(8);
    for (int v = 1; v < 8; v++) depth[v] = depth[up[v]] + 1;
    iota(tin.begin(), tin.end(), 0);
    auto lca = [&](int u, int v) {
        while (u != v) {
            if (depth[u] < depth[v]) swap(u, v);
            u = up[u];
        }
        return u;
    };
    auto [nodes, par] = virtualTree({5, 2, 4}, tin, lca);
    for (size_t i = 0; i < nodes.size(); i++) {
        cout << nodes[i];
        if (par[i] < 0) cout << " é a raiz\n";
        else cout << " pende de " << par[i] << ", aresta de " << depth[nodes[i]] - depth[par[i]] << '\n';
    }
}
