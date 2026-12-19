// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(5);
    auto add = [&](int u, int v) { g[u].push_back(v); };
    add(0, 1), add(1, 2), add(2, 0), add(2, 3), add(3, 4), add(4, 3);
    SCC s(g);
    cout << "componentes: " << s.count << '\n';
    for (auto &c : s.components()) {
        for (int v : c) cout << v << ' ';
        cout << '\n';
    }
    auto dag = s.condensation(g);
    for (int c = 0; c < s.count; c++)
        for (int d : dag[c]) cout << "DAG: " << c << " -> " << d << '\n';
}
