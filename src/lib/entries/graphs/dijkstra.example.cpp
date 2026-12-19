// SPDX-License-Identifier: MIT
int main() {
    vector<vector<pair<int, long long>>> g(5);
    auto add = [&](int u, int v, long long w) { g[u].push_back({v, w}); };
    add(0, 1, 4), add(0, 2, 1), add(2, 1, 2), add(1, 3, 5), add(2, 3, 8);
    Dijkstra d(g, 0);
    for (int v = 0; v < 5; v++) {
        cout << v << ':';
        if (!d.reached(v)) {
            cout << " inalcançável\n";
            continue;
        }
        cout << ' ' << d.dist[v] << ", caminho";
        for (int u : d.path(v)) cout << ' ' << u;
        cout << '\n';
    }
}
