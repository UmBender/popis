// SPDX-License-Identifier: MIT
int main() {
    StaticCht cht({{-1, 0}, {0, 2}, {1, 0}, {0, 1}});
    cout << cht.query(-5) << ' ' << cht.query(0) << ' ' << cht.query(7) << '\n';  // 5 2 7
    for (auto &p : cht.pieces()) {
        cout << (p.from == LLONG_MIN ? "-inf" : to_string(p.from)) << ": ";
        cout << p.k << "x + " << p.m << '\n';
    }
}
