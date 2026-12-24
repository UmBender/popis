// SPDX-License-Identifier: MIT
int main() {
    RollbackSegtree seg({5, 1, 4, 2, 3});
    int start = seg.snapshot();
    seg.chmax(1, 4, 3);
    cout << seg.min(0, 5) << ' ' << seg.min(0, 3) << '\n';
    int mid = seg.snapshot();
    seg.chmax(0, 5, 6);
    cout << seg.min(0, 5) << '\n';
    seg.rollback(mid);
    cout << seg.min(0, 5) << '\n';
    seg.rollback(start);
    cout << seg.min(0, 5) << '\n';
}
