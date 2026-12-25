// SPDX-License-Identifier: MIT
int main() {
    vector<vector<pair<int, long long>>> g(6);
    for (auto [u, v, w] : {tuple{0, 1, 4}, {1, 2, 2}, {1, 3, 1}, {3, 4, 5}, {3, 5, 2}})
        g[u].push_back({v, w}), g[v].push_back({u, w});
    auto [len, path] = treeDiameter(g);
    cout << "comprimento " << len << "\ncaminho";
    for (int v : path) cout << ' ' << v;
    cout << '\n';
}
