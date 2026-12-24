// SPDX-License-Identifier: MIT
int main() {
    XorBasis s;
    for (uint64_t x : {6, 3, 5}) cout << s.insert(x) << ' ';  // 5 = 6 ^ 3
    cout << '\n' << s.rank() << ' ' << (1 << s.rank()) << '\n';
    cout << s.maxXor() << ' ' << s.maxXor(1) << '\n';
    cout << s.contains(0) << ' ' << s.contains(5) << ' ' << s.contains(4) << '\n';
    for (int k = 0; k < 1 << s.rank(); k++) cout << s.kth(k) << ' ';
    cout << '\n';
}
