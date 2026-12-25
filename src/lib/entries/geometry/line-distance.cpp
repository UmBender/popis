// SPDX-License-Identifier: MIT
// Title: Distance to lines and segments
// Description: Signed distance to a line, distance to a segment and between segments, side of a line.
// Usage:
//   double s = lineDistance(a, b, p);        // line ab (a != b); > 0 when p is to the left of a -> b
//   double d = segmentDistance(a, b, p);     // closed segment ab; a == b is a point
//   double g = segmentsDistance(a, b, c, d); // 0 when the segments meet
//   int k = sideOf(a, b, p, eps);            // 1 left, -1 right, 0 within distance eps of the line
//   integer T: signs are exact for |coordinates| <= 1e9; the distances are rounded to double
// Complexity: O(1).
// Requires: geometry/point, geometry/segment-intersection
template <class T> double lineDistance(Point<T> a, Point<T> b, Point<T> p) {
    return double(a.cross(b, p)) / double((b - a).dist());
}

template <class T> double segmentDistance(Point<T> a, Point<T> b, Point<T> p) {
    // behind one end (or a == b): that end is the closest point
    if ((p - a).dot(b - a) <= 0) return double((p - a).dist());
    if ((p - b).dot(a - b) <= 0) return double((p - b).dist());
    return fabs(lineDistance(a, b, p));
}

template <class T> double segmentsDistance(Point<T> a, Point<T> b, Point<T> c, Point<T> d) {
    if (segmentsIntersect(a, b, c, d)) return 0;
    // disjoint segments: some end realises the distance
    return min({segmentDistance(a, b, c), segmentDistance(a, b, d), segmentDistance(c, d, a),
                segmentDistance(c, d, b)});
}

template <class T> int sideOf(Point<T> a, Point<T> b, Point<T> p, double eps) {
    double d = lineDistance(a, b, p);
    return (d > eps) - (d < -eps);
}
