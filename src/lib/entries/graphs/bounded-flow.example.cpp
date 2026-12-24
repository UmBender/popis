// SPDX-License-Identifier: MIT
int main() {
    BoundedFlow b(4);
    vector<array<int, 4>> edges = {{0, 1, 1, 3}, {0, 2, 0, 2}, {1, 2, 1, 2}, {1, 3, 0, 2}, {2, 3, 1, 3}};
    for (auto [u, v, lo, hi] : edges) b.addEdge(u, v, lo, hi);
    cout << "circulação viável: " << (b.feasible() ? "sim" : "não") << '\n';
    cout << "fluxo máximo: " << b.flow(0, 3) << '\n';
    for (int i = 0; i < 5; i++) {
        auto [u, v, lo, hi] = edges[i];
        cout << u << "->" << v << ": " << b.flowOn(i) << " em [" << lo << ", " << hi << "]\n";
    }
}
