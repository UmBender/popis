// SPDX-License-Identifier: MIT
int main() {
    // a square with one diagonal and a leaf hanging from vertex 2
    vector<Point<long long>> ps{{0, 0}, {4, 0}, {4, 4}, {0, 4}, {6, 6}};
    vector<vector<int>> g{{1, 2, 3}, {0, 2}, {0, 1, 3, 4}, {0, 2}, {2}};
    for (const auto &face : planarFaces(ps, g)) {
        long long twice = 0;
        for (size_t i = 0; i < face.size(); i++)
            twice += ps[face[i]].cross(ps[face[(i + 1) % face.size()]]);
        for (int v : face) cout << v << ' ';
        cout << "| 2A = " << twice << '\n';
    }
}
