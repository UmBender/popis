// SPDX-License-Identifier: MIT
int main() {
    vector<bitset<8>> g(5);
    for (auto [u, v] : {pair{0, 1}, {0, 2}, {1, 2}, {2, 3}, {3, 4}}) g[u][v] = g[v][u] = true;
    maximalCliques(g, [](const vector<int> &clique) {
        cout << "clique:";
        for (int v : clique) cout << ' ' << v;
        cout << '\n';
    });
}
