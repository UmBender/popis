// SPDX-License-Identifier: MIT
int main() {
    Fenwick2D<> f(4, 5);
    f.add(0, 0, 3);
    f.add(1, 2, 4);
    f.add(3, 4, 5);
    cout << f.sum(2, 3) << '\n';        // rows 0..1, columns 0..2
    cout << f.sum(1, 1, 4, 5) << '\n';  // rows 1..3, columns 1..4
    f.add(1, 2, -4);
    cout << f.sum(4, 5) << '\n';
}
