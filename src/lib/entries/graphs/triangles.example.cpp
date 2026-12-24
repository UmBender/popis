// SPDX-License-Identifier: MIT
int main() {
    vector<vector<int>> g = {{1, 2, 3}, {0, 2}, {0, 1, 3}, {0, 2, 4}, {3}};
    vector<array<int, 3>> found;
    triangles(g, [&](int u, int v, int w) {
        array<int, 3> t = {u, v, w};
        sort(t.begin(), t.end());
        found.push_back(t);
    });
    sort(found.begin(), found.end());
    cout << "triângulos: " << found.size() << '\n';
    for (auto [a, b, c] : found) cout << a << ' ' << b << ' ' << c << '\n';
}
