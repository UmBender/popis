// SPDX-License-Identifier: MIT
int main() {
    MaxAddSegtree seg(5);
    seg.add(0, 3, 4);
    seg.add(2, 5, 3);
    cout << seg.max(0, 5) << ' ' << seg.max(3, 5) << '\n';
    seg.add(2, 3, -6);
    cout << seg.max(0, 5) << ' ' << seg.max(2, 4) << '\n';
}
