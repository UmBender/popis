// SPDX-License-Identifier: MIT
// Title: Linear transformation
// Description: The rotation, scaling and translation that takes p0 to q0 and p1 to q1, applied to r.
// Usage:
//   Point<double> s = linearTransformation(p0, p1, q0, q1, r);   // p0 != p1
//   q0 == q1 is allowed (everything goes to q0); there is no mirroring
// Complexity: O(1).
// Requires: geometry/point
template <class T> Point<double> linearTransformation(Point<T> p0, Point<T> p1, Point<T> q0, Point<T> q1, Point<T> r) {
    Point<double> dp(p1 - p0), dq(q1 - q0), w(r - p0);
    // z = dq / dp as complex numbers: it rotates and scales dp into dq
    Point<double> z = Point<double>{dp.dot(dq), dp.cross(dq)} / dp.dist2();
    return Point<double>(q0) + Point<double>{w.x * z.x - w.y * z.y, w.x * z.y + w.y * z.x};
}
