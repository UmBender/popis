// SPDX-License-Identifier: MIT
int main() {
    vector<pair<int, int>> edges = {{0, 1}, {1, 2}, {2, 0}, {2, 3}, {3, 4}, {4, 2}};
    vector<int> walk = eulerianWalk(6, edges, false, 0);
    cout << "vértices: 0";
    int at = 0;
    for (int id : walk) {
        at = edges[id].first ^ edges[id].second ^ at;
        cout << ' ' << at;
    }
    cout << "\ndirigido, a partir de 3: " << eulerianWalk(6, edges, true, 3).size() << " arestas\n";
    cout << "com uma ponta solta: " << eulerianWalk(6, {{0, 1}, {0, 2}, {0, 3}}, false, 0).size() << " arestas\n";
}
