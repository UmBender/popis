// SPDX-License-Identifier: MIT
int main() {
    LineContainer lc;
    lc.add(-1, 8);
    lc.add(1, 0);
    lc.add(0, 5);
    for (long long x : {0, 4, 9}) cout << lc.query(x) << '\n';
}
