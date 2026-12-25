// SPDX-License-Identifier: MIT
int main() {
    vector<Point3<long long>> ps;
    for (int i = 0; i < 8; i++) ps.push_back({2 * (i & 1), 2 * (i >> 1 & 1), 2 * (i >> 2 & 1)});
    ps.push_back({1, 1, 1});
    ps.push_back({0, 0, 0});
    auto faces = hull3d(ps);
    set<int> used;
    for (auto &f : faces) used.insert(f.begin(), f.end());
    cout << faces.size() << " faces, " << used.size() << " vertices\n";
    ps.resize(4);
    cout << hull3d(ps).size() << " faces for a flat square\n";
}
