// SPDX-License-Identifier: MIT
int main() {
    // the string has to repeat: s[i] == s[i + 3] for i < 5
    RangeDsu dsu(8);
    int classes = 8;
    dsu.unite(0, 3, 5, [&](int, int) { classes--; });
    cout << classes << ' ' << dsu.same(0, 6) << ' ' << dsu.same(0, 1) << '\n';
}
