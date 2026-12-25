// SPDX-License-Identifier: MIT
int main() {
    // corner tetrahedron with legs 2, 3 and 4, away from the origin
    vector<Point3<long long>> ps{{5, 5, 5}, {7, 5, 5}, {5, 8, 5}, {5, 5, 9}};
    vector<array<int, 3>> faces{{0, 2, 1}, {0, 1, 3}, {0, 3, 2}, {1, 2, 3}};
    cout << (long long)volume6(ps, faces) << '\n';
    cout << fixed << setprecision(2) << polyhedronVolume(ps, faces) << '\n';
    for (auto &f : faces) swap(f[1], f[2]);
    cout << polyhedronVolume(ps, faces) << '\n';
}
