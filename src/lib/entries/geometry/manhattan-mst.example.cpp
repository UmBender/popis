// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> ps{{0, 0}, {3, 1}, {4, 4}, {0, 5}, {3, 1}};
    auto [total, edges] = manhattanMst(ps);
    cout << total << ' ' << edges.size() << '\n';
    for (auto [i, j] : edges) cout << min(i, j) << '-' << max(i, j) << ' ';
    cout << '\n';
}
