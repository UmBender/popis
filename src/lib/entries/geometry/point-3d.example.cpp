// SPDX-License-Identifier: MIT
int main() {
    Point3<long long> a{1, 0, 0}, b{0, 2, 0}, c{0, 0, 3};
    cout << a.dot(b) << '\n';
    cout << a.cross(b) << '\n';
    cout << a.normal(b, c) << '\n';
    cout << b.dist2() << ' ' << c.dist() << '\n';
    Point3<double> v{1, 2, 3}, axis{1, 1, 1};
    cout << fixed << setprecision(3);
    cout << v.rotate(2 * acos(-1.0L) / 3, axis) << '\n';
    cout << axis.unit() << '\n';
}
