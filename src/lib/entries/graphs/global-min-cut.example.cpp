// SPDX-License-Identifier: MIT
int main() {
    vector<vector<long long>> w(5, vector<long long>(5, 0));
    for (auto [u, v, c] : vector<array<int, 3>>{{0, 1, 5}, {0, 2, 4}, {1, 2, 6}, {2, 3, 2}, {1, 3, 1}, {3, 4, 7}})
        w[u][v] = w[v][u] = c;
    auto [value, side] = globalMinCut(w);
    sort(side.begin(), side.end());
    cout << "corte mínimo: " << value << "\num lado:";
    for (int v : side) cout << ' ' << v;
    cout << '\n';
}
