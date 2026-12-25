// SPDX-License-Identifier: MIT
// Title: Point 3D
// Description: 3D point/vector Point3<T> (integer or real T) with dot, cross, lengths, plane normal and rotation.
// Usage:
//   Point3<long long> a{1, 2, 3}, b{4, 5, 6};  a + b, a - b, -a, a * k, a / k, a == b, a < b (x, y, z)
//   a.dot(b), a.cross(b)        // cross: right-hand rule, perpendicular to both
//   a.dist2() (squared length, exact), a.dist()
//   a.normal(b, c)              // (b - a) x (c - a): normal of the plane abc, not normalized
//   v.unit(), v.rotate(rad, axis)  // real T only; axis through the origin, counterclockwise seen from its tip
// Complexity: O(1) per operation.
template <class T> struct Point3 {
    T x = 0, y = 0, z = 0;
    Point3 operator+(Point3 o) const { return {x + o.x, y + o.y, z + o.z}; }
    Point3 operator-(Point3 o) const { return {x - o.x, y - o.y, z - o.z}; }
    Point3 operator-() const { return {-x, -y, -z}; }
    Point3 operator*(T k) const { return {x * k, y * k, z * k}; }
    Point3 operator/(T k) const { return {x / k, y / k, z / k}; }
    friend Point3 operator*(T k, Point3 p) { return p * k; }
    Point3 &operator+=(Point3 o) { return *this = *this + o; }
    Point3 &operator-=(Point3 o) { return *this = *this - o; }
    auto operator<=>(const Point3 &) const = default;
    T dot(Point3 o) const { return x * o.x + y * o.y + z * o.z; }
    Point3 cross(Point3 o) const { return {y * o.z - z * o.y, z * o.x - x * o.z, x * o.y - y * o.x}; }
    T dist2() const { return dot(*this); }
    long double dist() const { return sqrtl((long double)dist2()); }
    Point3 unit() const { return *this / dist(); }
    Point3 normal(Point3 a, Point3 b) const { return (a - *this).cross(b - *this); }
    Point3 rotate(long double angle, Point3 axis) const {
        long double c = cosl(angle), s = sinl(angle);
        Point3 u = axis.unit(), w = u.cross(*this);
        long double along = u.dot(*this) * (1 - c);
        return {T(x * c + w.x * s + u.x * along), T(y * c + w.y * s + u.y * along),
                T(z * c + w.z * s + u.z * along)};
    }
    friend istream &operator>>(istream &in, Point3 &p) { return in >> p.x >> p.y >> p.z; }
    friend ostream &operator<<(ostream &out, Point3 p) { return out << p.x << ' ' << p.y << ' ' << p.z; }
};
