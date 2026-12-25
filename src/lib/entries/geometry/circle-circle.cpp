// SPDX-License-Identifier: MIT
// Title: Two circles
// Description: Common points of two circles and the area common to the two discs.
// Usage:
//   vector<Point<double>> ps = circleCircle(c1, r1, c2, r2);   // 0, 1 or 2 points
//   the first of two points is on the left of c1 -> c2; equal centers give no points
//   tangent within 1e-9 * max(1, r1, r2): one point
//   double area = circleOverlapArea(c1, r1, c2, r2);           // any two discs, r >= 0
// Complexity: O(1).
// Requires: geometry/point
template <class T> vector<Point<double>> circleCircle(Point<T> c1, double r1, Point<T> c2, double r2) {
    using P = Point<double>;
    P a(c1), v = P(c2) - a;
    double d2 = v.dist2(), d = sqrt(d2), tol = 1e-9 * max({1.0, r1, r2});
    if (d2 == 0 || d > r1 + r2 + tol || d < fabs(r1 - r2) - tol) return {};
    double x = (d2 + (r1 - r2) * (r1 + r2)) / (2 * d);  // from c1 to the common chord
    P mid = a + v * (x / d);
    if (d >= r1 + r2 - tol || d <= fabs(r1 - r2) + tol) return {mid};
    P half = v.perp() * (sqrt((r1 - x) * (r1 + x)) / d);
    return {mid + half, mid - half};
}

template <class T> double circleOverlapArea(Point<T> c1, double r1, Point<T> c2, double r2) {
    double d = (Point<double>(c2) - Point<double>(c1)).dist();
    if (d >= r1 + r2) return 0;
    if (d <= fabs(r1 - r2)) return acos(-1.0) * min(r1, r2) * min(r1, r2);
    // the part of one disc beyond the chord: its sector minus the triangle
    auto cap = [d](double r, double s) {
        double t = acos(clamp((d * d + (r - s) * (r + s)) / (2 * d * r), -1.0, 1.0));
        return r * r * (t - sin(2 * t) / 2);
    };
    return cap(r1, r2) + cap(r2, r1);
}
