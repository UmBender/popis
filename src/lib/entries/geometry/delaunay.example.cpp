// SPDX-License-Identifier: MIT
int main() {
    vector<Point<long long>> ps{{0, 0}, {4, 0}, {5, 4}, {0, 3}, {2, 1}};
    auto triangles = delaunay(ps);
    for (auto &t : triangles) rotate(t.begin(), min_element(t.begin(), t.end()), t.end());
    sort(triangles.begin(), triangles.end());
    for (auto [a, b, c] : triangles) cout << a << b << c << ' ';
    cout << '\n';
    cout << delaunayEdges(ps).size() << '\n';
}
