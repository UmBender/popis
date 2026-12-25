// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g(6);
    for (auto [u, v] : {pair{0, 1}, {1, 2}, {1, 3}, {3, 4}, {3, 5}}) g[u].push_back(v), g[v].push_back(u);
    vector<long long> h = distanceHistogram(g);
    for (size_t d = 1; d < h.size(); d++) cout << "distância " << d << ": " << h[d] << " pares\n";
}
