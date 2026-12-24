// SPDX-License-Identifier: MIT
int main() {
    // repaint a strip of 10 tiles and list the colours
    IntervalMap<int> a(10, 0);
    a.assign(2, 7, 1);
    a.assign(4, 9, 2);
    cout << a.get(3) << ' ' << a.get(4) << '\n';
    a.forEach(0, 10, [](int l, int r, int v) { cout << '[' << l << ',' << r << ")=" << v << ' '; });
    cout << '\n';
}
