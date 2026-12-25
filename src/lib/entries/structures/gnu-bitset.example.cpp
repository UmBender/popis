// SPDX-License-Identifier: MIT
int main() {
    bitset<100> a;
    a.set(3), a.set(64), a.set(99);
    for (int i : setBits(a)) cout << i << ' ';  // 3 64 99
    cout << '\n';

    int n = 70;  // read at run time
    tr2::dynamic_bitset<> d(n), e(n);
    d.set(1), d.set(5), d.set(69);
    e.set(5), e.set(69);
    for (int i : setBits(d & e)) cout << i << ' ';  // 5 69
    cout << '\n';
    d.reset();
    cout << d.size() << ' ' << d.count() << '\n';  // 70 0
}
