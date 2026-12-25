// SPDX-License-Identifier: MIT
int main() {
    KruskalTree t(5, {{0, 1, 4}, {1, 2, 1}, {0, 2, 3}, {2, 3, 7}, {3, 4, 2}});
    cout << "árvore geradora mínima: " << t.total << '\n';
    for (int x = 5; x < (int)t.par.size(); x++)
        cout << "nó " << x << ": filhos " << t.child[x][0] << ' ' << t.child[x][1] << ", peso " << t.weight[x]
             << ", folhas " << t.leaves[x] << '\n';
    // vertices reachable from 0 with edges of weight up to 3
    int x = 0;
    while (t.par[x] != -1 && t.weight[t.par[x]] <= 3) x = t.par[x];
    cout << "de 0 com peso até 3: " << t.leaves[x] << " vértices\n";
}
