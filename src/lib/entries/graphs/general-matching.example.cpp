// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(6);
    for (auto [u, v] : {pair{0, 1}, {1, 2}, {2, 3}, {3, 4}, {4, 2}, {4, 5}})
        g[u].push_back(v), g[v].push_back(u);
    auto mate = generalMatching(g);
    for (int v = 0; v < 6; v++)
        if (mate[v] > v) cout << v << " - " << mate[v] << '\n';
}
