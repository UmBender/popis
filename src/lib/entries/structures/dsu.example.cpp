// SPDX-License-Identifier: MIT
int main() {
    DSU dsu(5);
    for (auto [a, b] : {pair{0, 1}, {2, 3}, {1, 0}, {1, 3}})
        cout << a << '-' << b << ": " << (dsu.unite(a, b) ? "uniu" : "já juntos") << '\n';
    cout << "componentes: " << dsu.count() << ", tamanho de 2: " << dsu.size(2) << '\n';
}
