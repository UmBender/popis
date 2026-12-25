// SPDX-License-Identifier: MIT
int main() {
    auto edges = havelHakimi({3, 2, 2, 2, 1});
    cout << "arestas:";
    for (auto [u, v] : *edges) cout << ' ' << u << '-' << v;
    cout << "\n3 3 1 1: " << (havelHakimi({3, 3, 1, 1}) ? "gráfica" : "não é gráfica") << '\n';
}
