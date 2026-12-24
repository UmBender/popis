// SPDX-License-Identifier: MIT
int main() {
    HopcroftKarp hk(3, 3);
    for (auto [u, v] : {pair{0, 0}, {0, 1}, {1, 0}, {2, 0}}) hk.addEdge(u, v);
    cout << "emparelhamento: " << hk.maxMatching() << '\n';
    for (int u = 0; u < 3; u++)
        if (hk.matchL[u] != -1) cout << 'L' << u << " - R" << hk.matchL[u] << '\n';
    auto [cl, cr] = hk.vertexCover();
    cout << "cobertura:";
    for (int u : cl) cout << " L" << u;
    for (int v : cr) cout << " R" << v;
    cout << '\n';
}
