// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(5);
    for (int v = 0; v + 1 < 5; v++) g[v].push_back(v + 1), g[v + 1].push_back(v);
    CentroidTree ct(g);
    for (int v = 0; v < 5; v++)
        cout << v << ": pai " << ct.par[v] << ", nível " << ct.level[v] << '\n';
}
