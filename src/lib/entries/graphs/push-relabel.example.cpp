// SPDX-License-Identifier: MIT
int main() {
    PushRelabel d(4);
    vector<pair<int, int>> edges = {{0, 1}, {0, 2}, {1, 2}, {1, 3}, {2, 3}};
    vector<int> cap = {3, 2, 5, 2, 3};
    for (int i = 0; i < 5; i++) d.addEdge(edges[i].first, edges[i].second, cap[i]);
    cout << "fluxo máximo: " << d.flow(0, 3) << '\n';
    for (int i = 0; i < 5; i++)
        cout << edges[i].first << "->" << edges[i].second << ": " << d.flowOn(i) << '/' << cap[i] << '\n';
    cout << "lado da fonte no corte mínimo:";
    auto side = d.minCut();
    for (int v = 0; v < 4; v++)
        if (side[v]) cout << ' ' << v;
    cout << '\n';
}
