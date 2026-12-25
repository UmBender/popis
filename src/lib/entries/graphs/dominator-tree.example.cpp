// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g = {{1}, {2, 3}, {4}, {4}, {5, 1}, {}, {5}};
    vector<int> idom = dominatorTree(g, 0);
    cout << "idom:";
    for (int d : idom) cout << ' ' << d;
    cout << "\nobrigatórios até o 5:";
    for (int v = idom[5]; v != 0; v = idom[v]) cout << ' ' << v;
    cout << '\n';
}
