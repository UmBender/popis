// SPDX-License-Identifier: MIT
long long add(long long x, long long y) { return x + y; }
long long zero() { return 0; }

int main() {
    Segtree<long long, add, zero> seg(vector<long long>{3, 1, 4, 1, 5});
    cout << seg.query(1, 4) << '\n';
    seg.set(2, 10);
    cout << seg.query(1, 4) << ' ' << seg.all() << '\n';
    cout << seg.maxRight(0, [](long long s) { return s <= 14; }) << '\n';
}
