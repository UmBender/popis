// SPDX-License-Identifier: MIT
int main() {
    SegtreeBeats seg({5, 1, 4, 2, 3});
    seg.chmin(0, 5, 3);
    cout << seg.sum(0, 5) << ' ' << seg.max(0, 5) << '\n';
    seg.chmax(1, 4, 2);
    seg.add(2, 5, 10);
    cout << seg.sum(0, 5) << ' ' << seg.min(0, 5) << ' ' << seg.max(1, 3) << '\n';
}
