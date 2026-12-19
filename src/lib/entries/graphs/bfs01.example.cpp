// SPDX-License-Identifier: MIT
int main() {
    vector<vector<pair<int, int>>> g(4);
    auto add = [&](int u, int v, int w) { g[u].push_back({v, w}); };
    add(0, 1, 1), add(0, 2, 0), add(2, 1, 0), add(1, 3, 1), add(2, 3, 1);
    BFS01 b(g, 0);
    for (int v = 0; v < 4; v++) cout << "dist[" << v << "] = " << b.dist[v] << '\n';
    cout << "caminho até 3:";
    for (int v : b.path(3)) cout << ' ' << v;
    cout << '\n';
}
