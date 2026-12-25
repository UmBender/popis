// SPDX-License-Identifier: MIT
// Title: Polyhedron volume
// Description: signed volume of a polyhedron given by triangular faces oriented outwards.
// Usage:
//   vector<Point3<long long>> ps;  vector<array<int, 3>> faces;  // indices into ps
//   faces: counterclockwise seen from outside (hull3d gives them this way)
//   volume6(ps, faces)            // six times the signed volume; exact for integer T (__int128)
//   polyhedronVolume(ps, faces)   // the signed volume; negative if the faces point inwards
// Complexity: O(f) for f faces.
template <class T> using Volume = conditional_t<is_floating_point_v<T>, long double, __int128>;

// Sum of the signed tetrahedra from ps[0] to every face.
template <class T>
Volume<T> volume6(const vector<Point3<T>> &ps, const vector<array<int, 3>> &faces) {
    using V = Point3<Volume<T>>;
    auto from = [&](int i) {
        Point3<T> p = ps[i], o = ps[0];
        return V{Volume<T>(p.x) - o.x, Volume<T>(p.y) - o.y, Volume<T>(p.z) - o.z};
    };
    Volume<T> total = 0;
    for (auto [a, b, c] : faces) total += from(a).dot(from(b).cross(from(c)));
    return total;
}

template <class T>
long double polyhedronVolume(const vector<Point3<T>> &ps, const vector<array<int, 3>> &faces) {
    return (long double)volume6(ps, faces) / 6;
}
