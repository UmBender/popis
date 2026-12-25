// SPDX-License-Identifier: MIT
// sequência de graus: Havel-Hakimi com fila de prioridade
optional<vector<pair<int, int>>> havelHakimi(const vector<int>& deg) {
    priority_queue<pair<int, int>> q;  // (grau que falta, vértice)
    for (int v = 0; v < (int)deg.size(); v++) {
        if (deg[v] < 0) return nullopt;
        if (deg[v] > 0) q.push({deg[v], v});
    }
    vector<pair<int, int>> edges, taken;
    while (!q.empty()) {
        auto [d, v] = q.top();
        q.pop();
        if (d > (int)q.size()) return nullopt;  // não há vizinhos suficientes
        taken.clear();
        while (d--) taken.push_back(q.top()), q.pop();
        for (auto [rest, u] : taken) {
            edges.push_back({v, u});
            if (rest > 1) q.push({rest - 1, u});
        }
    }
    return edges;
}
