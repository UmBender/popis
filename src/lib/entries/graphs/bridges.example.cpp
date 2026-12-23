// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> edges{{0, 1}, {1, 2}, {2, 0}, {2, 3}, {3, 4}, {3, 4}, {4, 5}};
    TwoEdgeCC t(6, edges);
    for (int e : t.bridges()) cout << "ponte: " << edges[e].first << '-' << edges[e].second << '\n';
    cout << "componentes: " << t.count << '\n';
}
