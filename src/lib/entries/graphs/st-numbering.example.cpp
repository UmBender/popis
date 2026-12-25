// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> edges = {{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 0}, {1, 3}};
    vector<vector<int>> g(5);
    for (auto [u, v] : edges) g[u].push_back(v), g[v].push_back(u);
    cout << "ordem de 0 a 2:";
    for (int v : stNumbering(g, 0, 2)) cout << ' ' << v;
    vector<vector<int>> star = {{1, 2, 3}, {0}, {0}, {0}};
    cout << "\nestrela: " << (stNumbering(star, 0, 1).empty() ? "não existe" : "existe") << '\n';
}
