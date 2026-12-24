// SPDX-License-Identifier: MIT
int main() {
    vector<array<long long, 3>> edges = {{0, 1, 4}, {0, 2, 5}, {2, 1, -3}, {1, 3, 2}, {3, 4, -1}, {4, 3, -1}};
    BellmanFord r = bellmanFord(6, edges, 0);
    for (int v = 0; v < 6; v++) {
        cout << v << ": ";
        if (r.dist[v] == LLONG_MAX) cout << "inalcançável\n";
        else if (r.dist[v] == LLONG_MIN) cout << "ciclo negativo\n";
        else cout << r.dist[v] << ", pai " << r.par[v] << '\n';
    }
}
