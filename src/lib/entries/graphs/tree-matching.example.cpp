// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(7);
    for (auto [u, v] : {pair{0, 1}, {1, 2}, {1, 3}, {3, 4}, {3, 5}, {5, 6}}) g[u].push_back(v), g[v].push_back(u);
    vector<int> mate = treeMatching(g);
    for (int v = 0; v < (int)g.size(); v++) {
        if (mate[v] == -1) cout << v << " livre\n";
        else if (v < mate[v]) cout << v << " com " << mate[v] << '\n';
    }
}
