// SPDX-License-Identifier: MIT
int main() {
    vector<int> par = {-1, 0, 0, 1, 1, 3}, weight = {50, 30, 40, 10, 20, 5};
    BinaryLifting up(par);
    cout << "2º ancestral de 5: " << up.kth(5, 2) << '\n';
    cout << "lca(5, 4) = " << up.lca(5, 4) << '\n';
    cout << "primeiro ancestral de 5 com peso >= 25: "
         << up.firstTrue(5, [&](int v) { return weight[v] >= 25; }) << '\n';
}
