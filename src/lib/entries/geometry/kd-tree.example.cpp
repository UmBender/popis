// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> ps{{0, 0}, {5, 4}, {9, 1}, {2, 7}, {8, 8}};
    KdTree<long long> tree(ps);
    auto [i, d2] = tree.nearest({7, 3});
    cout << i << ' ' << d2 << '\n';
    auto [j, e2] = tree.nearest(ps[i], i);  // the nearest to ps[i] other than itself
    cout << j << ' ' << e2 << '\n';
}
