// SPDX-License-Identifier: MIT
int main() {
    MinCostFlow mcf(4);
    int a = mcf.addEdge(0, 1, 2, 1);
    int b = mcf.addEdge(0, 2, 2, 4);
    mcf.addEdge(1, 3, 1, 1);
    mcf.addEdge(1, 2, 1, -2);
    mcf.addEdge(2, 3, 2, 1);
    auto [f, c] = mcf.flow(0, 3);
    cout << "fluxo " << f << ", custo " << c << '\n';
    cout << "saem da fonte: " << mcf.flowOn(a) << " e " << mcf.flowOn(b) << '\n';
}
