// SPDX-License-Identifier: MIT
int main() {
    vector<tuple<int, int, long long>> edges = {{0, 1, 5}, {0, 2, 4}, {1, 2, 6}, {2, 3, 2}, {1, 3, 1}, {3, 4, 7}};
    auto tree = gomoryHu(5, edges);
    for (int v = 1; v < 5; v++)
        cout << v << " - " << tree[v].first << " (corte " << tree[v].second << ")\n";
}
