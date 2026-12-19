// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(5);
    auto add = [&](int u, int v) { g[u].push_back(v); };
    add(4, 0), add(4, 1), add(2, 1), add(0, 3), add(1, 3);
    cout << "menor ordem:";
    for (int v : topoSort(g, true)) cout << ' ' << v;
    cout << '\n';
    add(3, 0);  // fecha o ciclo 0 -> 3 -> 0
    cout << "com ciclo, saíram " << topoSort(g, true).size() << " de 5\n";
}
