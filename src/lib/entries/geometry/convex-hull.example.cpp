// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> pts{{0, 0}, {1, 2}, {2, 1}, {3, 3}, {4, 0}};
    for (int i : convexHull(pts)) cout << i << ' ';
    cout << '\n';
}
