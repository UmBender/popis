// SPDX-License-Identifier: MIT
int main() {
    vector<bitset<8>> g(6);
    for (auto [u, v] : {pair{0, 1}, {0, 2}, {1, 2}, {1, 3}, {2, 3}, {0, 3}, {3, 4}, {4, 5}})
        g[u][v] = g[v][u] = true;
    cout << "clique máxima:";
    for (int v : maximumClique(g)) cout << ' ' << v;
    cout << "\nindependente máximo: " << maximumIndependentSet(g).size() << " vértices\n";
}
