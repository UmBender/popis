// SPDX-License-Identifier: MIT
int main() {
    // try some edges, then take them back
    DsuRollback dsu(4);
    dsu.unite(0, 1);
    int s = dsu.snapshot();
    dsu.unite(2, 3);
    dsu.unite(1, 3);
    cout << dsu.size(0) << ' ' << dsu.count() << '\n';
    dsu.rollback(s);
    cout << dsu.size(0) << ' ' << dsu.size(3) << ' ' << dsu.count() << '\n';
}
